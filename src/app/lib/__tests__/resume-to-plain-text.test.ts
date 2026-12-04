import { resumeToPlainText } from "lib/resume-to-plain-text";
import { initialResumeState } from "lib/redux/resumeSlice";
import { initialSettings } from "lib/redux/settingsSlice";
import { deepClone } from "lib/deep-clone";
import type { Resume } from "lib/redux/types";

test("plain text follows the PDF: contact line, sections in order, hidden sections left out", () => {
  const r = deepClone(initialResumeState) as Resume;
  r.profile = { name: "Jane Tester", email: "jane@example.com", phone: "555-1234", location: "Austin, TX", url: "jane.dev, github.com/jane", summary: "Builds things." };
  r.workExperiences = [{ company: "Acme", location: "Remote", jobTitle: "Engineer", date: "2022 - Present", descriptions: ["Built X", ""] }];
  r.educations[0] = { school: "State U", degree: "BS CS", date: "2021", gpa: "3.8", descriptions: [] };
  r.skills.descriptions = ["React, TypeScript"];
  const settings = deepClone(initialSettings);
  settings.formsOrder = ["educations", "workExperiences", "projects", "skills", "custom"];
  settings.formToShow.skills = false;

  expect(resumeToPlainText(r, settings)).toBe(
    [
      "Jane Tester",
      "jane@example.com | 555-1234 | Austin, TX",
      "jane.dev | github.com/jane",
      "",
      "Builds things.",
      "",
      "EDUCATION",
      "BS CS | State U",
      "2021 | GPA 3.8",
      "",
      "WORK EXPERIENCE",
      "Engineer | Acme | Remote",
      "2022 - Present",
      "- Built X",
      "",
    ].join("\n")
  );
});
