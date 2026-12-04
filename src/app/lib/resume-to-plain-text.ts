import type { Resume } from "lib/redux/types";
import type { Settings } from "lib/redux/settingsSlice";

/**
 * Plain-text resume for pasting into online application forms. Follows the PDF:
 * same section order, headings and hidden sections.
 */
export const resumeToPlainText = (resume: Resume, settings: Settings): string => {
  const { profile } = resume;
  const lines = (...xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
  const bullets = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean).map((x) => `- ${x}`);
  const joinLine = (...xs: string[]) => xs.map((x) => x.trim()).filter(Boolean).join(" | ");

  const sections: Record<string, string[]> = {
    workExperiences: resume.workExperiences.flatMap((w) =>
      w.company || w.jobTitle
        ? ["", ...lines(joinLine(w.jobTitle, w.company, w.location), w.date), ...bullets(w.descriptions)]
        : []
    ),
    educations: resume.educations.flatMap((e) =>
      e.school || e.degree
        ? ["", ...lines(joinLine(e.degree, e.school), joinLine(e.date, e.gpa && `GPA ${e.gpa}`)), ...bullets(e.descriptions)]
        : []
    ),
    projects: resume.projects.flatMap((p) =>
      p.project ? ["", ...lines(joinLine(p.project, p.date)), ...bullets(p.descriptions)] : []
    ),
    skills: [
      ...lines(resume.skills.featuredSkills.map((s) => s.skill.trim()).filter(Boolean).join(", ")),
      ...bullets(resume.skills.descriptions),
    ],
    custom: bullets(resume.custom.descriptions),
  };

  const body = settings.formsOrder
    .filter((form) => settings.formToShow[form] && sections[form].some((l) => l.trim()))
    .map((form) => [settings.formToHeading[form].toUpperCase(), ...sections[form].filter((l, i) => i > 0 || l)].join("\n"));

  return [
    ...lines(profile.name, joinLine(profile.email, profile.phone, profile.location), joinLine(...profile.url.split(","))),
    ...(profile.summary.trim() ? ["", profile.summary.trim()] : []),
    ...body.map((b) => "\n" + b),
  ]
    .join("\n")
    .trim() + "\n";
};
