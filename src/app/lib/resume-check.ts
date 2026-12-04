import type { Resume } from "lib/redux/types";
import { PLACEHOLDER } from "lib/example-bullets";

/**
 * Resume checker: rule-based checks that run in the browser (no AI, no network).
 * Each check has a weight; the score is the weighted share of checks passed.
 */
export type Check = {
  id: string;
  label: string; // what is checked, phrased as the goal
  passed: boolean;
  fix: string; // what to do when it fails
  weight: number;
};

// First words that describe duties instead of results
const WEAK_STARTS = new Set(
  "responsible worked helped assisted handled did was were tasked duties participated involved in charge".split(" ")
);
const PRONOUNS = /\b(i|me|my|mine|we|our)\b/i;
const HAS_NUMBER = /\d|%|\$|€|£|₱/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BULLET_CHARS = 220;
const MAX_SUMMARY_WORDS = 60;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const firstWord = (s: string) => (words(s)[0] ?? "").toLowerCase().replace(/[^a-z-]/g, "");
const pct = (n: number, total: number) => (total ? n / total : 1);

export const checkResume = (resume: Resume): { score: number; checks: Check[] } => {
  const { profile, workExperiences, educations, skills } = resume;
  const jobs = workExperiences.filter((w) => w.company.trim() || w.jobTitle.trim());
  const bullets = jobs.flatMap((w) => w.descriptions.map((d) => d.trim()).filter(Boolean));
  const weak = bullets.filter((b) => WEAK_STARTS.has(firstWord(b)));
  const withPronoun = bullets.filter((b) => PRONOUNS.test(b));
  const withNumber = bullets.filter((b) => HAS_NUMBER.test(b));
  const tooLong = bullets.filter((b) => b.length > MAX_BULLET_CHARS);
  const allText = [
    ...Object.values(profile),
    ...bullets,
    ...resume.educations.flatMap((e) => e.descriptions),
    ...resume.projects.flatMap((p) => p.descriptions),
    ...skills.descriptions,
    ...resume.custom.descriptions,
  ];
  const withPlaceholder = allText.filter((t) => PLACEHOLDER.test(t));
  const jobsWithoutDates = jobs.filter((w) => !w.date.trim());
  const jobsWithFewBullets = jobs.filter((w) => w.descriptions.filter((d) => d.trim()).length < 2);
  const hasSkills =
    skills.featuredSkills.some((s) => s.skill.trim()) || skills.descriptions.some((d) => d.trim());
  const summaryWords = words(profile.summary).length;
  const list = (items: string[]) => items.slice(0, 3).map((s) => `"${s.length > 50 ? s.slice(0, 50) + "…" : s}"`).join(", ");

  const checks: Check[] = [
    {
      id: "placeholders",
      label: "No [placeholders] left from the examples",
      passed: withPlaceholder.length === 0,
      fix: `Replace the [brackets] with your own facts in: ${list(withPlaceholder)}.`,
      weight: 4,
    },
    {
      id: "name",
      label: "Your name is at the top",
      passed: Boolean(profile.name.trim()),
      fix: "Add your full name.",
      weight: 3,
    },
    {
      id: "email",
      label: "A valid email address",
      passed: EMAIL.test(profile.email.trim()),
      fix: profile.email.trim() ? `"${profile.email}" doesn't look like an email address.` : "Add an email address recruiters can reply to.",
      weight: 3,
    },
    {
      id: "phone",
      label: "A phone number",
      passed: profile.phone.replace(/\D/g, "").length >= 7,
      fix: "Add a phone number with area or country code.",
      weight: 2,
    },
    {
      id: "location",
      label: "Your city or region",
      passed: Boolean(profile.location.trim()),
      fix: "Add a city and region (or \"Remote\"); many job filters use location.",
      weight: 1,
    },
    {
      id: "experience",
      label: "At least one job, project or internship",
      passed: jobs.length > 0,
      fix: "Add work experience; internships, volunteer work and freelance projects count.",
      weight: 3,
    },
    {
      id: "dates",
      label: "Every job has dates",
      passed: jobs.length > 0 && jobsWithoutDates.length === 0,
      fix: jobsWithoutDates.length
        ? `Add dates to: ${list(jobsWithoutDates.map((w) => w.company || w.jobTitle))}.`
        : "Add a job first.",
      weight: 2,
    },
    {
      id: "bullets",
      label: "At least 2 bullet points per job",
      passed: jobs.length > 0 && jobsWithFewBullets.length === 0,
      fix: jobsWithFewBullets.length
        ? `Add bullets to: ${list(jobsWithFewBullets.map((w) => w.company || w.jobTitle))}. Use the example bullets to get started.`
        : "Add a job first.",
      weight: 2,
    },
    {
      id: "results",
      label: "At least a third of bullets show numbers or results",
      passed: bullets.length > 0 && pct(withNumber.length, bullets.length) >= 1 / 3,
      fix: `${withNumber.length} of ${bullets.length} bullets have a number. Add sizes, percentages, money or time saved.`,
      weight: 2,
    },
    {
      id: "strong-verbs",
      label: "Bullets start with what you did, not \"Responsible for\"",
      passed: bullets.length > 0 && weak.length === 0,
      fix: weak.length
        ? `Start with an action verb (Led, Built, Reduced…) instead of: ${list(weak)}.`
        : "Add bullet points to your jobs.",
      weight: 2,
    },
    {
      id: "no-pronouns",
      label: "No \"I\", \"me\" or \"my\" in bullets",
      passed: bullets.length > 0 && withPronoun.length === 0,
      fix: withPronoun.length
        ? `Resumes leave out the subject. Rewrite: ${list(withPronoun)}.`
        : "Add bullet points to your jobs.",
      weight: 1,
    },
    {
      id: "bullet-length",
      label: `Bullets are under ${MAX_BULLET_CHARS} characters`,
      passed: bullets.length > 0 && tooLong.length === 0,
      fix: tooLong.length ? `Split or shorten: ${list(tooLong)}.` : "Add bullet points to your jobs.",
      weight: 1,
    },
    {
      id: "summary",
      label: `Summary is under ${MAX_SUMMARY_WORDS} words`,
      passed: summaryWords <= MAX_SUMMARY_WORDS,
      fix: `Your summary has ${summaryWords} words. Keep it to two or three sentences.`,
      weight: 1,
    },
    {
      id: "education",
      label: "Education is listed",
      passed: educations.some((e) => e.school.trim() || e.degree.trim()),
      fix: "Add your school, or a course or certificate.",
      weight: 1,
    },
    {
      id: "skills",
      label: "Skills are listed",
      passed: hasSkills,
      fix: "Add skills; hiring software searches for them.",
      weight: 2,
    },
  ];

  // With no bullets yet, the "at least 2 bullets" check says what to do; judging bullet
  // quality would only repeat it four times
  const applicable = bullets.length
    ? checks
    : checks.filter((c) => !["results", "strong-verbs", "no-pronouns", "bullet-length"].includes(c.id));
  const total = applicable.reduce((sum, c) => sum + c.weight, 0);
  const earned = applicable.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
  return { score: Math.round((earned / total) * 100), checks: applicable };
};
