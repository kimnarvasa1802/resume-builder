import {
  toIsoDate,
  fromIsoDate,
  toJsonResume,
  fromJsonResume,
  JsonResumeError,
  DEFAULT_CUSTOM_HEADING,
} from "lib/json-resume";
import type { Resume } from "lib/redux/types";

const featured = (skill = "", rating = 4) => ({ skill, rating });
const resume: Resume = {
  profile: {
    name: "Jane Tester",
    email: "jane@example.com",
    phone: "(555) 123-4567",
    url: "janetester.dev, github.com/jane",
    summary: "Engineer who ships.",
    location: "Austin, TX",
  },
  workExperiences: [
    { company: "Acme Corp", location: "Remote", jobTitle: "Software Engineer", date: "Jun 2022 - Present", descriptions: ["Built X", "Led Y"] },
    { company: "Globex", location: "", jobTitle: "Intern", date: "May 2021 - Aug 2021", descriptions: [] },
  ],
  educations: [
    { school: "State University", degree: "Bachelor of Science in Computer Science", date: "May 2022", gpa: "3.8", descriptions: ["Dean's list"] },
  ],
  projects: [{ project: "OpenResume", date: "2023", descriptions: ["Revived a 9k-star project"] }],
  skills: {
    featuredSkills: [featured("TypeScript", 4), featured("React", 3), featured(), featured(), featured(), featured()],
    descriptions: ["Tools: Git, Docker"],
  },
  custom: { descriptions: ["AWS Certified Developer (2024)"] },
};

describe("dates", () => {
  test.each([
    ["Jun 2022", "2022-06"],
    ["June 2022", "2022-06"],
    ["Sept. 2020", "2020-09"],
    ["06/2022", "2022-06"],
    ["2022", "2022"],
    ["2022-06-15", "2022-06"],
    ["Summer 2021", undefined],
    ["13/2022", undefined],
  ])("toIsoDate(%p) = %p", (text, iso) => expect(toIsoDate(text)).toBe(iso));

  test("fromIsoDate", () => {
    expect(fromIsoDate("2022-06")).toBe("Jun 2022");
    expect(fromIsoDate("2022-06-15")).toBe("Jun 2022");
    expect(fromIsoDate("2022")).toBe("2022");
  });
});

describe("toJsonResume", () => {
  const json = toJsonResume(resume, "CERTIFICATIONS") as any;

  test("maps fields to the JSON Resume schema", () => {
    expect(json.basics).toEqual({
      name: "Jane Tester",
      email: "jane@example.com",
      phone: "(555) 123-4567",
      url: "janetester.dev",
      summary: "Engineer who ships.",
      location: { city: "Austin", region: "TX" },
      profiles: [{ url: "github.com/jane" }],
    });
    expect(json.work[0]).toEqual({ name: "Acme Corp", location: "Remote", position: "Software Engineer", startDate: "2022-06", highlights: ["Built X", "Led Y"] });
    expect(json.work[1]).toEqual({ name: "Globex", position: "Intern", startDate: "2021-05", endDate: "2021-08" });
    expect(json.education[0]).toEqual({
      institution: "State University",
      studyType: "Bachelor of Science",
      area: "Computer Science",
      score: "3.8",
      endDate: "2022-05",
      courses: ["Dean's list"],
    });
    expect(json.skills).toEqual([{ name: "TypeScript", level: "5/5" }, { name: "React", level: "4/5" }, { name: "Tools: Git, Docker" }]);
    expect(json.openresume).toEqual({ custom: ["AWS Certified Developer (2024)"], customHeading: "CERTIFICATIONS" });
  });

  test("dates in JSON Resume ISO format only", () => {
    const iso = /^\d{4}(-\d{2})?$/;
    for (const item of [...json.work, ...json.education, ...json.projects]) {
      for (const d of [item.startDate, item.endDate].filter(Boolean)) expect(d).toMatch(iso);
    }
  });

  test("skips empty entries", () => {
    const empty = fromJsonResume({ basics: {} }).resume;
    expect(toJsonResume(empty)).toEqual({ $schema: expect.any(String), basics: {} });
  });
});

test("round trip keeps the resume and custom heading", () => {
  const { resume: back, customHeading } = fromJsonResume(JSON.parse(JSON.stringify(toJsonResume(resume, "CERTIFICATIONS"))));
  expect(back).toEqual(resume);
  expect(customHeading).toBe("CERTIFICATIONS");
});

describe("fromJsonResume", () => {
  test("puts sections OpenResume has no form for into the custom section", () => {
    const { resume: r, customHeading } = fromJsonResume({
      basics: { name: "A" },
      certificates: [{ name: "AWS SAA", issuer: "Amazon", date: "2024-03" }],
      awards: [{ title: "Hackathon winner", awarder: "MLH" }],
      languages: [{ language: "English", fluency: "Native" }, { language: "Spanish" }],
      interests: [{ name: "Chess" }],
    });
    expect(r.custom.descriptions).toEqual([
      "AWS SAA, Amazon (Mar 2024)",
      "Hackathon winner, MLH",
      "Languages: English (Native), Spanish",
      "Interests: Chess",
    ]);
    expect(customHeading).toBe(DEFAULT_CUSTOM_HEADING);
  });

  test("work summary and skill keywords are kept", () => {
    const { resume: r } = fromJsonResume({
      work: [{ name: "Acme", summary: "Did things", highlights: ["One"], startDate: "2020" }],
      skills: [{ name: "Web", level: "Expert", keywords: ["HTML", "CSS"] }],
    });
    expect(r.workExperiences[0]).toEqual({ company: "Acme", location: "", jobTitle: "", date: "2020 - Present", descriptions: ["Did things", "One"] });
    expect(r.skills.descriptions).toEqual(["Web: HTML, CSS"]);
    expect(r.skills.featuredSkills).toHaveLength(6);
  });

  test("rejects files that aren't a JSON Resume", () => {
    for (const bad of [null, "text", [], 42, { hello: "world" }]) {
      expect(() => fromJsonResume(bad)).toThrow(JsonResumeError);
    }
  });

  test("ignores wrong types and caps sizes (untrusted input)", () => {
    const { resume: r } = fromJsonResume({
      basics: { name: { evil: true }, email: 42, summary: "x".repeat(10_000) },
      work: [...Array(500)].map(() => ({ name: "Co", highlights: [1, null, "ok"] })),
      skills: "not an array",
    });
    expect(r.profile.name).toBe("");
    expect(r.profile.email).toBe("");
    expect(r.profile.summary).toHaveLength(2000);
    expect(r.workExperiences).toHaveLength(50);
    expect(r.workExperiences[0].descriptions).toEqual(["ok"]);
    expect(r.skills.descriptions).toEqual([]);
  });
});

// Official sample from github.com/jsonresume/resume-schema (MIT)
test("imports the official JSON Resume sample", () => {
  const { resume: r } = fromJsonResume(require("./sample.resume.json"));
  expect(r.profile).toMatchObject({ name: "Richard Hendriks", email: "richard.hendriks@mail.com" });
  expect(r.profile.location).not.toBe("");
  expect(r.workExperiences[0].company).not.toBe("");
  expect(r.workExperiences[0].date).toMatch(/\d{4}/);
  expect(r.educations[0].school).not.toBe("");
  expect(r.skills.descriptions.length).toBeGreaterThan(0);
  expect(r.custom.descriptions.length).toBeGreaterThan(0); // awards, languages, interests...
});
