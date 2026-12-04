import { tokenize, extractKeywords, matchKeywords } from "lib/keyword-match";

const JOB = `Senior Frontend Engineer
We are looking for a frontend engineer with strong React and TypeScript experience.
You will build React components, write TypeScript, and own our design system.
Experience with Node.js, CI/CD and GraphQL APIs is a plus. Machine learning is nice to have;
our machine learning team works closely with you. Knowledge of C++ or C# is a bonus.`;

test("tokenize keeps tech names and drops sentence punctuation", () => {
  expect(tokenize("Node.js, CI/CD and C++. Also C# and APIs.")).toEqual(["node.js", "ci/cd", "and", "c++", "also", "c#", "and", "api"]);
});

test("extractKeywords ranks repeated terms, keeps repeated phrases, skips filler", () => {
  const keywords = extractKeywords(JOB);
  expect(keywords.slice(0, 4)).toEqual(expect.arrayContaining(["react", "typescript", "frontend engineer", "machine learning"]));
  expect(keywords).toEqual(expect.arrayContaining(["node.js", "ci/cd", "graphql", "api", "c++", "c#"]));
  for (const filler of ["experience", "strong", "looking", "we", "plus", "team"]) expect(keywords).not.toContain(filler);
  // "machine" and "learning" only ever appear together, so the phrase replaces them
  expect(keywords).not.toContain("machine");
});

test("matchKeywords splits found and missing and scores", () => {
  const resume = "Built React apps in TypeScript with GraphQL API. Frontend engineer. Node.js.";
  const { found, missing, score } = matchKeywords(JOB, resume);
  expect(found).toEqual(expect.arrayContaining(["react", "typescript", "graphql", "api", "frontend engineer", "node.js"]));
  expect(missing).toEqual(expect.arrayContaining(["machine learning", "ci/cd", "c++"]));
  expect(found.length + missing.length).toBe(extractKeywords(JOB).length);
  expect(score).toBe(Math.round((found.length / (found.length + missing.length)) * 100));
});

test("whole words only: 'java' is not found in 'javascript'", () => {
  expect(matchKeywords("Java Java Java", "JavaScript developer").missing).toEqual(["java"]);
});

test("empty job description", () => {
  expect(matchKeywords("", "anything")).toEqual({ found: [], missing: [], score: 0 });
});

test("no junk keywords from contractions, '3+ years' or plural filler", () => {
  const keywords = extractKeywords("We're hiring. 3+ years of Liquid. Liquid themes. Figma is a plus. Don't worry, we're nice.");
  for (const junk of ["re", "3+", "3", "plu", "plus", "dont", "were"]) expect(keywords).not.toContain(junk);
  expect(keywords[0]).toBe("liquid");
});
