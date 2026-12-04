import type {
  FeaturedSkill,
  Resume,
  ResumeEducation,
  ResumeProject,
  ResumeWorkExperience,
} from "lib/redux/types";
import {
  initialEducation,
  initialFeaturedSkill,
  initialProject,
  initialWorkExperience,
} from "lib/redux/resumeSlice";
import { deepClone } from "lib/deep-clone";

/**
 * Converts between OpenResume's resume and the JSON Resume standard (https://jsonresume.org/schema).
 * Sections JSON Resume has but OpenResume doesn't (certificates, awards, languages...) go into
 * the custom section on import. The custom section itself is kept under an "openresume" key on
 * export, which other JSON Resume tools ignore.
 */

type Obj = Record<string, unknown>;
export type JsonResume = Obj;

const MAX_ITEMS = 50;
const MAX_TEXT = 2000;
const NUM_FEATURED_SKILLS = 6;
export const DEFAULT_CUSTOM_HEADING = "ADDITIONAL INFORMATION";

// ---------- Dates: OpenResume uses free text ("Jun 2022 - Present"), JSON Resume uses ISO 8601 ----------
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RANGE_SEPARATOR = /\s+(?:-|–|—|to)\s+/i;
const PRESENT = /^(present|current|now)$/i;

/** "Jun 2022" | "June 2022" | "06/2022" | "2022" | "2022-06" → "2022-06" / "2022"; anything else → undefined */
export const toIsoDate = (text: string): string | undefined => {
  const t = text.trim();
  let m = t.match(/^(\d{4})(?:-(\d{2}))?(?:-\d{2})?$/);
  if (m) return m[2] ? `${m[1]}-${m[2]}` : m[1];
  m = t.match(/^(\d{1,2})\/(\d{4})$/);
  if (m && +m[1] >= 1 && +m[1] <= 12) return `${m[2]}-${m[1].padStart(2, "0")}`;
  m = t.match(/^([A-Za-z]{3,9})\.?\s+(\d{4})$/);
  if (m) {
    const month = MONTHS.findIndex((name) => m![1].toLowerCase().startsWith(name.toLowerCase()));
    if (month >= 0) return `${m[2]}-${String(month + 1).padStart(2, "0")}`;
  }
  return undefined;
};

/** "2022-06" → "Jun 2022", "2022" → "2022"; non-ISO text passes through */
export const fromIsoDate = (iso: string): string => {
  const m = iso.trim().match(/^(\d{4})(?:-(\d{2}))?/);
  if (!m) return iso.trim();
  const month = m[2] ? MONTHS[+m[2] - 1] : undefined;
  return month ? `${month} ${m[1]}` : m[1];
};

/** A single date ("May 2022") is an end date, e.g. graduation. "X - Present" has only a start date. */
const toDateRange = (text: string): { startDate?: string; endDate?: string } => {
  const parts = text.split(RANGE_SEPARATOR);
  if (parts.length === 1) return { endDate: toIsoDate(parts[0]) };
  const [start, end] = parts;
  return { startDate: toIsoDate(start), endDate: PRESENT.test(end.trim()) ? undefined : toIsoDate(end) };
};

const fromDateRange = (startDate: string, endDate: string): string => {
  const start = startDate && fromIsoDate(startDate);
  const end = endDate && fromIsoDate(endDate);
  if (start) return `${start} - ${end || "Present"}`;
  return end;
};

// Drop undefined and empty values so the exported file stays clean
const compact = <T extends Obj>(o: T): T =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0))
  ) as T;
const nonEmpty = (lines: string[]) => lines.filter((l) => l.trim() !== "");

// ---------- Export ----------
export const toJsonResume = (resume: Resume, customHeading?: string): JsonResume => {
  const { profile, workExperiences, educations, projects, skills, custom } = resume;
  const [city, ...region] = profile.location.split(",");
  // First website is basics.url, any others become profiles
  const [url, ...otherUrls] = profile.url.split(",").map((u) => u.trim()).filter(Boolean);
  return compact({
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: compact({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      url,
      summary: profile.summary,
      location: profile.location.trim()
        ? compact({ city: city.trim(), region: region.join(",").trim() })
        : undefined,
      profiles: otherUrls.map((u) => ({ url: u })),
    }),
    work: workExperiences
      .filter((w) => w.company || w.jobTitle)
      .map((w) =>
        compact({
          name: w.company,
          location: w.location,
          position: w.jobTitle,
          ...toDateRange(w.date),
          highlights: nonEmpty(w.descriptions),
        })
      ),
    education: educations
      .filter((e) => e.school || e.degree)
      .map((e) => {
        const [studyType, ...area] = e.degree.split(/\s+in\s+/i);
        return compact({
          institution: e.school,
          studyType: studyType.trim(),
          area: area.join(" in ").trim(),
          score: e.gpa,
          ...toDateRange(e.date),
          courses: nonEmpty(e.descriptions),
        });
      }),
    projects: projects
      .filter((p) => p.project)
      .map((p) => compact({ name: p.project, ...toDateRange(p.date), highlights: nonEmpty(p.descriptions) })),
    // Featured skills keep their 1–5 rating as "n/5"; skill bullets become plain skills
    skills: [
      ...skills.featuredSkills.filter((s) => s.skill.trim()).map((s) => ({ name: s.skill, level: `${s.rating + 1}/5` })),
      ...nonEmpty(skills.descriptions).map((name) => ({ name })),
    ],
    openresume: nonEmpty(custom.descriptions).length
      ? { custom: nonEmpty(custom.descriptions), customHeading }
      : undefined,
  });
};

// ---------- Import (untrusted input: accept only strings/arrays of the expected shape, capped) ----------
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
const str = (x: unknown) => (typeof x === "string" ? x.trim().slice(0, MAX_TEXT) : "");
const objs = (x: unknown): Obj[] => (Array.isArray(x) ? x.filter(isObj).slice(0, MAX_ITEMS) : []);
const strs = (x: unknown) => (Array.isArray(x) ? x.map(str).filter(Boolean).slice(0, MAX_ITEMS) : []);
const join = (...parts: string[]) => parts.filter(Boolean).join(", ");
const withDate = (text: string, date: string) => (date ? `${text} (${fromIsoDate(date)})` : text);

export class JsonResumeError extends Error {}

export const fromJsonResume = (input: unknown): { resume: Resume; customHeading: string } => {
  const KNOWN = ["basics", "work", "education", "projects", "skills", "certificates", "awards", "volunteer"];
  if (!isObj(input) || !KNOWN.some((k) => k in input)) {
    throw new JsonResumeError("This file isn't a JSON Resume (no basics, work, education or skills).");
  }
  const basics = isObj(input.basics) ? input.basics : {};
  const loc = isObj(basics.location) ? basics.location : {};

  const workExperiences: ResumeWorkExperience[] = objs(input.work).map((w) => ({
    company: str(w.name) || str(w.company), // "company" is the pre-1.0 schema name
    location: str(w.location),
    jobTitle: str(w.position),
    date: fromDateRange(str(w.startDate), str(w.endDate)),
    descriptions: [str(w.summary), ...strs(w.highlights)].filter(Boolean),
  }));
  const educations: ResumeEducation[] = objs(input.education).map((e) => ({
    school: str(e.institution),
    degree: [str(e.studyType), str(e.area)].filter(Boolean).join(" in "),
    gpa: str(e.score) || str(e.gpa),
    date: fromDateRange(str(e.startDate), str(e.endDate)),
    descriptions: strs(e.courses),
  }));
  const projects: ResumeProject[] = objs(input.projects).map((p) => ({
    project: str(p.name),
    date: fromDateRange(str(p.startDate), str(p.endDate)),
    descriptions: [str(p.description), ...strs(p.highlights)].filter(Boolean),
  }));

  const featuredSkills: FeaturedSkill[] = [];
  const skillLines: string[] = [];
  for (const s of objs(input.skills)) {
    const name = str(s.name);
    const keywords = strs(s.keywords).join(", ");
    const rating = str(s.level).match(/^([1-5])\/5$/);
    if (rating && name && featuredSkills.length < NUM_FEATURED_SKILLS) {
      featuredSkills.push({ skill: name, rating: +rating[1] - 1 });
    } else if (name || keywords) {
      skillLines.push(name && keywords ? `${name}: ${keywords}` : name || keywords);
    }
  }
  while (featuredSkills.length < NUM_FEATURED_SKILLS) featuredSkills.push({ ...initialFeaturedSkill });

  // Sections OpenResume has no form for go into the custom section, one bullet each
  const ext = isObj(input.openresume) ? input.openresume : {};
  const languages = objs(input.languages)
    .map((l) => (str(l.fluency) && str(l.language) ? `${str(l.language)} (${str(l.fluency)})` : str(l.language)))
    .filter(Boolean);
  const interests = objs(input.interests).map((i) => str(i.name)).filter(Boolean);
  const customLines = [
    ...strs(ext.custom),
    ...objs(input.certificates).map((c) => withDate(join(str(c.name), str(c.issuer)), str(c.date))),
    ...objs(input.awards).map((a) => withDate(join(str(a.title), str(a.awarder)), str(a.date))),
    ...objs(input.publications).map((p) => withDate(join(str(p.name), str(p.publisher)), str(p.releaseDate))),
    ...objs(input.volunteer).map((v) =>
      withDate(join(str(v.position), str(v.organization)), fromDateRange(str(v.startDate), str(v.endDate)))
    ),
    languages.length ? `Languages: ${languages.join(", ")}` : "",
    interests.length ? `Interests: ${interests.join(", ")}` : "",
  ].filter((line) => line.trim());

  const resume: Resume = {
    profile: {
      name: str(basics.name),
      email: str(basics.email),
      phone: str(basics.phone),
      url: [str(basics.url) || str(basics.website), ...objs(basics.profiles).map((p) => str(p.url))]
        .filter(Boolean)
        .join(", "),
      summary: str(basics.summary),
      location: join(str(loc.city), str(loc.region)) || str(loc.address),
    },
    // The builder expects at least one (empty) entry per section
    workExperiences: workExperiences.length ? workExperiences : [deepClone(initialWorkExperience)],
    educations: educations.length ? educations : [deepClone(initialEducation)],
    projects: projects.length ? projects : [deepClone(initialProject)],
    skills: { featuredSkills, descriptions: skillLines },
    custom: { descriptions: customLines.slice(0, MAX_ITEMS) },
  };
  return { resume, customHeading: str(ext.customHeading) || DEFAULT_CUSTOM_HEADING };
};
