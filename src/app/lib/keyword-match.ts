import type { Resume } from "lib/redux/types";

/**
 * Compares a job description with a resume, entirely in the browser (no AI, no network).
 * Keywords are the job post's most frequent meaningful words, plus two-word phrases that
 * appear at least twice ("machine learning"). Tech names keep their symbols (C++, C#, Node.js, CI/CD).
 */

/** Plural "s" dropped so "APIs" matches "API"; names with symbols ("node.js") are left alone */
const normalize = (word: string) =>
  /^[a-z]{4,}$/.test(word) && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;

// Common English words and job-post filler that say nothing about the role
const STOP_WORDS = new Set(
  `a about above across after again against all also am an and any are as at be because been before being
below between both but by can could did do does doing down during each either etc every few for from
further had has have having he her here hers him his how i if in into is it its itself just least less
let like may me might more most much must my no nor not now of off on once one only or other our ours
out over own per please same she should so some such than that the their theirs them then there these
they this those through to too under until up upon us very via was we were what when where whether which
while who whom why will with within without would you your yours
ability able across apply applicant applicants based best bonus candidate candidates closely company
day days demonstrated environment equal etc excellent experience experiences familiarity good great
help highly ideal including job join knowledge level looking make new opportunity opportunities paid
plus position preferred proficiency proficient proven related required requirement requirements
responsibilities responsible role roles skill skills strong team teams understanding using well work
working world year years build building nice own senior junior write writing maintain optimize run
need want dont doesnt isnt arent wont cant youll youre youve weve theyre`
    .split(/\s+/)
    .map((w) => normalize(w)) // compare in the same form as tokens ("plus" → "plu")
);

const TOKEN = /[a-z0-9][a-z0-9+#./-]*[a-z0-9+#]|[a-z0-9]/g;
const MAX_KEYWORDS = 40;


export const tokenize = (text: string) =>
  (text.toLowerCase().replace(/['’]/g, "").match(TOKEN) ?? []) // "we're" → "were"
    .map((w) => w.replace(/[./-]+$/, "")) // trailing "." of a sentence, not of "node.js"
    .filter(Boolean)
    .map(normalize);

const isKeyword = (w: string) => !STOP_WORDS.has(w) && !/^\d+\+?$/.test(w) && w.length > 1;

export const extractKeywords = (jobDescription: string, max = MAX_KEYWORDS): string[] => {
  const words = tokenize(jobDescription);
  const counts = new Map<string, number>();
  const add = (k: string) => counts.set(k, (counts.get(k) ?? 0) + 1);
  words.forEach((w, i) => {
    if (!isKeyword(w)) return;
    add(w);
    const next = words[i + 1];
    if (next && next !== w && isKeyword(next)) add(`${w} ${next}`);
  });
  // A phrase counts only if repeated; then it replaces its single words when they add nothing
  const phrases = Array.from(counts).filter(([k, n]) => k.includes(" ") && n >= 2);
  const covered = new Set(phrases.flatMap(([k, n]) => k.split(" ").filter((w) => counts.get(w) === n)));
  return Array.from(counts)
    .filter(([k]) => !k.includes(" ") && !covered.has(k))
    .concat(phrases)
    .sort((a, b) => b[1] - a[1] || b[0].split(" ").length - a[0].split(" ").length)
    .slice(0, max)
    .map(([k]) => k);
};

export const resumeToText = (resume: Resume) =>
  [
    ...Object.values(resume.profile),
    ...resume.workExperiences.flatMap((w) => [w.company, w.jobTitle, ...w.descriptions]),
    ...resume.educations.flatMap((e) => [e.school, e.degree, ...e.descriptions]),
    ...resume.projects.flatMap((p) => [p.project, ...p.descriptions]),
    ...resume.skills.featuredSkills.map((s) => s.skill),
    ...resume.skills.descriptions,
    ...resume.custom.descriptions,
  ].join("\n");

export const matchKeywords = (jobDescription: string, resumeText: string) => {
  const resumeTokens = ` ${tokenize(resumeText).join(" ")} `;
  const keywords = extractKeywords(jobDescription);
  const found = keywords.filter((k) => resumeTokens.includes(` ${k} `));
  const missing = keywords.filter((k) => !found.includes(k));
  return { found, missing, score: keywords.length ? Math.round((found.length / keywords.length) * 100) : 0 };
};
