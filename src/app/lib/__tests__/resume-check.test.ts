import { checkResume } from "lib/resume-check";
import { initialResumeState } from "lib/redux/resumeSlice";
import { deepClone } from "lib/deep-clone";
import type { Resume } from "lib/redux/types";

const strong = (): Resume => {
  const r = deepClone(initialResumeState) as Resume;
  r.profile = {
    name: "Jane Tester",
    email: "jane@example.com",
    phone: "(555) 123-4567",
    url: "",
    summary: "Frontend engineer who ships accessible web apps.",
    location: "Austin, TX",
  };
  r.workExperiences = [
    {
      company: "Acme",
      location: "",
      jobTitle: "Engineer",
      date: "2022 - Present",
      descriptions: ["Built a checkout that raised conversion 12%", "Led a team of 4 engineers", "Cut page load time by 1.2 s"],
    },
  ];
  r.educations[0].school = "State University";
  r.skills.descriptions = ["React, TypeScript"];
  return r;
};
const failed = (r: Resume) => checkResume(r).checks.filter((c) => !c.passed).map((c) => c.id);

test("a complete resume passes every check and scores 100", () => {
  expect(failed(strong())).toEqual([]);
  expect(checkResume(strong()).score).toBe(100);
});

test("an empty resume fails the key checks and scores low", () => {
  const { score, checks } = checkResume(deepClone(initialResumeState) as Resume);
  expect(score).toBeLessThan(30);
  for (const id of ["name", "email", "phone", "experience", "skills"]) {
    expect(checks.find((c) => c.id === id)?.passed).toBe(false);
  }
});

test("flags weak starts, pronouns, missing numbers and long bullets, naming the bullet", () => {
  const r = strong();
  r.workExperiences[0].descriptions = [
    "Responsible for the website",
    "I improved the team's process",
    "Wrote docs " + "and more ".repeat(30),
  ];
  expect(failed(r)).toEqual(expect.arrayContaining(["strong-verbs", "no-pronouns", "results", "bullet-length"]));
  const weak = checkResume(r).checks.find((c) => c.id === "strong-verbs")!;
  expect(weak.fix).toContain("Responsible for the website");
});

test("invalid email, missing dates, too few bullets, long summary", () => {
  const r = strong();
  r.profile.email = "jane at example";
  r.profile.summary = "word ".repeat(80);
  r.workExperiences.push({ company: "Globex", location: "", jobTitle: "Intern", date: "", descriptions: ["Shipped 3 features"] });
  expect(failed(r)).toEqual(expect.arrayContaining(["email", "dates", "bullets", "summary"]));
  expect(checkResume(r).checks.find((c) => c.id === "dates")!.fix).toContain("Globex");
});

test("'I' inside a word like 'API' or 'iOS' is not a pronoun", () => {
  const r = strong();
  r.workExperiences[0].descriptions = ["Built an API for 2 iOS apps", "Led 3 migrations"];
  expect(failed(r)).not.toContain("no-pronouns");
});

test("flags [placeholders] left from example bullets", () => {
  const r = strong();
  r.workExperiences[0].descriptions.push("Grew revenue by [X]% year over year");
  expect(failed(r)).toContain("placeholders");
  expect(checkResume(r).checks.find((c) => c.id === "placeholders")!.fix).toContain("Grew revenue by [X]%");
});

test("bullet-quality checks wait until there are bullets", () => {
  const r = strong();
  r.workExperiences[0].descriptions = [];
  const ids = checkResume(r).checks.map((c) => c.id);
  expect(ids).toContain("bullets");
  expect(ids).not.toContain("strong-verbs");
  expect(ids).not.toContain("results");
});
