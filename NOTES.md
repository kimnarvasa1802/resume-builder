# Baseline notes (M0, 2026-12-04)

The state of OpenResume as inherited (upstream commit `4f8255a`, 2024-10-29), recorded so the README can show a before/after.

## Build and tests
- Node 22.13, `npm ci`: 750 packages installed.
- `npm run build`: **passes** (Next.js 13.4.4). Warnings: `punycode` is deprecated. First Load JS is about 560 kB on `/` and `/resume-builder`.
- `npm run test:ci`: **passes**, 3 suites and 7 tests. Only `cx`, the char iterator and section extraction are tested; there are no tests for the builder, the PDF output or the parser end to end.
- Jest warns about a "haste module naming collision" because `output: 'standalone'` copies `package.json` into `.next/standalone`. It will go away when M1 switches to `output: 'export'`.

## Security (`npm audit`): 36 vulnerabilities (6 critical, 17 high)
- `next` ≤ 15.5.28: critical. Fixed by the M1 upgrade.
- `pdfjs-dist` ≤ 4.7.76: includes CVE-2024-4367 (a crafted PDF can run JavaScript). The resume parser opens PDFs that users upload, so **this is the most important fix**. Upgrade it, and pass `isEvalSupported: false` to `getDocument` in `src/app/lib/parse-resume-from-pdf/read-pdf.ts`.
- `crypto-js` < 4.2.0: critical, pulled in through `@react-pdf/renderer` 3 → `@react-pdf/pdfkit`. Fixed by upgrading React-pdf.
- `pdfjs` (not `pdfjs-dist`) is a dependency that nothing in `src/` imports. Remove it.
- The rest are build-tool transitive dependencies (babel, postcss, micromatch and others), which upgrades fix.

## PDF text layer
- **Passes.** A resume rendered with `@react-pdf/renderer` 3.1.10 and the app's Lato font, then read back with pdfjs, gave `["Jane Doe","WORK EXPERIENCE","Software Engineer at Acme","EDUCATION","BS Computer Science"]`: selectable text in the right order. Script: a scratch check; turn it into the real M2 test.
- pdfjs in Node needs `DOMMatrix` and `Path2D` stubbed for text extraction (it uses no `canvas`).

## Most-wanted open issues (upstream, by 👍)
| Issue | 👍 | Plan |
|---|---|---|
| #18 Import/export JSON Resume (+ #12, 6👍) | 14 | **M3, already planned** |
| #13 Page breaks look bad (+ #65, #132 no top margin on page 2, #88) | 10 | **M3: fix page 2 top margin and breaks** |
| #1 Certificates section (+ #113 Honors and Awards) | 6 | M3: map to JSON Resume `certificates` / `awards` |
| #58 More than one custom section | 6 | M3 |
| #33 / #26 Location for roles and education | 3+2 | M3: JSON Resume has `location` |
| #145 Parser can't read the builder's own PDFs | 3 | **M3: the M2 round-trip test catches this** |
| #124 Multiple websites | 5 | M3 if cheap (JSON Resume `profiles`) |
| #17 More templates | 5 | M4 |
| #81 GPA not applicable | 3 | Quick fix: field already optional? Check |
| #53 / #51 / #69 / #90 Avatar | 7+4+4+4 | Skip: photos hurt ATS parsing and invite bias. Say so in the README |
| #39 / #20 Markdown or rich text | 6+3 | Later |
| #25 Editable document (DOCX) | 3 | Out of scope |
| #27 AI tailoring to a job description | 3 | Out of scope; the keyword match (M3) covers part of it without AI |

# M1 modernize (2026-12-04)

| | Before | After |
|---|---|---|
| Next.js | 13.4.4 (`standalone`) | 16.5 (Turbopack, static `export` for Cloudflare Pages) |
| React | 18.2 | 19.3 |
| `@react-pdf/renderer` | 3.1.10 | 4.9 |
| `pdfjs-dist` | 3.7 | 6.5 |
| Redux Toolkit / react-redux | 1.9 / 8 | 2.16 / 9 |
| Jest | 29 | 30 |
| ESLint | 8, `.eslintrc.json` | 9, flat `eslint.config.mjs` |
| `npm audit` | 36 (6 critical, 17 high) | **0 in shipped code**; 18 moderate in Jest's own dev tooling (glob/minimatch), no fix upstream yet |

## What broke and how it was fixed
- **Parser crashed** (`fontName.toLowerCase` of undefined): pdfjs 6 drops font names unless asked. Fix: `fontExtraProperties: true` in `read-pdf.ts`. The parser uses font names to detect bold text.
- pdfjs worker: `pdf.worker.entry` no longer exists → `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url)`.
- CVE-2024-4367 is gone with pdfjs ≥ 4.2.67 (the eval font path was removed), so `isEvalSupported` is no longer needed.
- Turbopack can't resolve `@import url("/fonts/fonts.css")` from `public/` → loaded with a `<link>` in `layout.tsx`.
- React 19 removed the global `JSX` namespace → `React.JSX.Element`. React-pdf 4: `update(document)` needs the document.
- Static export has no image optimizer → `images: { unoptimized: true }` (the testimonial images were 404s).
- Removed `@vercel/analytics` and the unused `pdfjs` package. Regenerated the lockfile (a stale optional `canvas@2` entry blocked Jest 30).

## Checked
- `tsc`, `npm run build`, `npm run test:ci` (7/7), `npm run lint` (0 errors).
- Browser smoke test (Chrome, static `out/`): all 4 pages load; the builder downloads a real PDF; the parser reads the name back from that PDF; no page errors.

## Known, not fixed yet
- 7 lint warnings from the new React Compiler rules (`set-state-in-effect` in InputGroup, NonEnglishFontsCSSLoader, Testimonials, resume-import; `static-components` in ResumeParserAlgorithmArticle). This pattern worked before; refactor later.
- Next 16 static export: link prefetches request `/<route>/__next.<route>.__PAGE__.txt` but the export writes `/<route>/__next.<route>/__PAGE__.txt`, so prefetches 404. Navigation still works (full page fetch). Recheck after the next Next.js release or on Cloudflare Pages.
- Tailwind stays on 3.4; v4 is a separate migration with no user benefit. Do it only if needed.
- Not deployed yet: Cloudflare Pages needs your account (`npx wrangler pages deploy out`).

# M2 tests and CI (2026-12-04)
- `npm run test:e2e` (Playwright, installed Chrome, against the static `out/` export via `e2e/serve.mjs`):
  - all 4 pages load with no page errors;
  - a resume typed into the builder downloads as a PDF whose text layer has name, email, company, job title, school and degree **in reading order** (the ATS claim, now tested);
  - the app's parser reads that PDF back (name, email, company, job title, school), so upstream **#145 does not reproduce** for a basic one-column resume.
- **Bug found and fixed:** on `/resume-parser`, the built-in example still parsing could finish after the user's upload and overwrite their result. The effect now ignores stale results.
- GitHub Actions (`.github/workflows/ci.yml`): lint → unit tests → build (also type-checks) → e2e, on every push and PR. Green.

# M3 features, part 1 (2026-12-04)
## JSON Resume import/export (upstream #18 14👍, #12; also covers #1 certificates, #113 awards)
- `src/app/lib/json-resume.ts` converts both ways. Free-text dates ↔ ISO dates (`Jun 2022 - Present` ↔ `startDate: 2022-06`; a single date is an end date, like graduation). "Degree in Major" ↔ `studyType` + `area`. Featured skill ratings ↔ `level: "n/5"`.
- Sections OpenResume has no form for (certificates, awards, publications, volunteer work, languages, interests) become bullets in the custom section. The custom section and its heading are exported under an `openresume` key, so our own export round-trips losslessly.
- Import is a trust boundary: 1 MB file cap, type checks, at most 50 items and 2,000 characters per field, and a clear error for non-resume JSON.
- Known limit: dates that aren't recognisable ("Summer 2021") are dropped on export.
- Tests: 18 unit tests (dates, mapping, lossless round trip, the official jsonresume sample, bad input) and 2 e2e (export → import in a fresh browser; bad file shows an error).

## Multi-page layout (upstream #13 10👍, #65, #132)
- Measured before the fix (3-page resume): page 2 and 3 text started at **-0.8pt** (cut at the paper edge), page 1 bottom 9pt, job 5 split across pages.
- After: every page has 24pt top/bottom padding (page 2+ text at ~29pt). The theme bar is pinned to the top edge, so page 1 is unchanged (22.6pt vs 21.1pt). Each job, school and project stays on one page. Headings need 36pt of content after them or move to the next page.
- Upstream PR #60 (never merged) set whole sections to "don't split", which leaves big gaps; this fix works per entry.
- e2e test checks margins on every page and that no job is split.

# M3 features, part 2 (2026-12-04)
## Lint warnings: all fixed
- Browser-only values (user agent, localStorage, font preference) now use `useSyncExternalStore` through `lib/use-client-value.ts`, instead of `setState` in an effect. Testimonials store a rotation number and derive class names. The parser article's `Scores` component moved out of render.
- The React Compiler rules are errors again: `npm run lint` reports 0 problems.

## Job description keyword match (new; partly covers upstream #27 without AI)
- "Match a job description" card at the top of the builder: paste a job post, get a score and found/missing keyword chips that update as you edit.
- `lib/keyword-match.ts`: the job post's most frequent meaningful words (top 40) plus two-word phrases that appear at least twice. Keeps tech names (C++, C#, Node.js, CI/CD, A/B). Drops filler words, contractions and "3+". "APIs" matches "API". Whole words only ("java" ≠ "javascript").
- Known limits: a phrase mentioned once ("Core Web Vitals") shows as single words; no synonyms ("JS" ≠ "JavaScript").
- Tests: 6 unit, 1 e2e (updates live as the resume changes).

# M3 part 3, M4, M5 (2026-12-04)
## Small issues
- #33 Location per job (form, PDF, JSON Resume `work.location`; old saved jobs get an empty location on load).
- #124 Several websites, comma-separated, each with its own icon (JSON Resume `basics.url` + `basics.profiles`).
- #81 Grades: any non-number text was already printed as typed; the field is now "GPA / Grade" with a CGPA example.
- **Not done: #58 several custom sections.** Settings have a fixed set of section keys; supporting several custom sections means changing the settings shape, the forms and the PDF. It's a bigger change than the request is worth for now.

## M4 accessibility and templates
- axe (WCAG 2.1 A/AA) on all 4 pages in e2e. Fixed: unlabelled section-heading inputs and zoom slider, invalid `<dl>` markup, low-contrast text, faded testimonial cards, keyboard access to scroll areas.
- Keyboard-only section reordering is tested. Settings selections are toggle buttons (`role=button`, `aria-pressed`).
- New Classic template (#17): black and white, centered name, underlined headings, single column.
- Lighthouse was not run; axe covers the automated WCAG checks.

## M5 showcase
- Branding: visible name "Resume Builder"; FAQ credits OpenResume and its authors and says this version isn't affiliated. Testimonials (quotes about the original product) removed.
- README rewritten with before/after, fixed issues, tests, screenshots (`docs/`). Original README in `docs/ORIGINAL_README.md`.
- Portfolio card: branch `add-resume-builder` in the portfolio repo (not merged; merge after the subdomain is live).
- Not done: Cloudflare deploy and `resume.kimpose.com` (blocked by permissions here; steps in the README Deploy section), upstream PR to OpenResume (your call).

# Design (2026-12-04, dark)
Concept: **ink, paper and a highlighter, at night**. The page is an ink desk, editing sections are dark sheets, the resume preview stays a real white page (the brightest thing on screen), and the one bold element is a yellow highlighter, the tool a recruiter skims a resume with.
- Colors (`tailwind.config.js`): ink `#E8ECF4` (main text), desk `#0E1525`, paper `#172038` (section sheets), highlight `#FFE15C` (main actions, matched keywords, current page, selected settings), onhighlight `#1C2541` (text on yellow), red pen `#FF8A8A` (missing keywords, checker fixes), pencil `#A6B0C6`, rule `#2C3858`. `color-scheme: dark` for native controls.
- Type: Libre Caslon Text for headings and the wordmark, Public Sans for the UI (self-hosted by `next/font`).
- Components (`globals.css`): `.btn-primary` (highlighter button), `.btn-secondary`, `.marker` (highlighted text), `.paper` (a sheet on a sheet); `HighlighterMeter` for scores.
- Settings show the selected option highlighted rather than in the resume color (the default resume color, ink navy, would vanish on the dark UI).
- Avoided on purpose: gradients, dot backgrounds, rounded floating cards, arrows in buttons, all-caps labels, third-party widgets. Motion: only the hero's typing resume (finished when reduced motion is on).

# Full check (2026-12-04)
- **Fixed:** no security headers (now CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy in `public/_headers`, applied by the e2e server too); hashed build files weren't cached (now a year, immutable); old OpenResume favicon; Next's unstyled 404; unlabelled color swatches; unused images (old logos, testimonials, company logos).
- **Search/AI search:** per-page titles, descriptions, canonical URLs, Open Graph/Twitter share image; `robots.txt`, `sitemap.xml`, `llms.txt`; WebApplication and FAQPage JSON-LD from the same data as the visible FAQ; e2e checks for all of it.
- **Found while testing:** a long cache on `/fonts/*` made Chrome fail to cache the 10 MB CJK font (`ERR_CACHE_WRITE_FAILURE`) and then the font didn't load, so fonts get no long cache.

## Gap list vs other builders (Zety, Reactive Resume)
| Feature | Status | Why |
|---|---|---|
| Resume score/checker | **Added** | 15 weighted rules in the browser, no AI |
| Pre-written bullet suggestions | **Added** | Our own examples for 12 roles, with [placeholders] the checker flags |
| Plain-text version | **Added** | "Copy text" for online application forms |
| Undo/redo, start over | **Added** | Whole-resume history, typing bursts are one step |
| Page count | **Added** | From the generated PDF |
| Job description matching | Added earlier | |
| Templates | 2 (Modern, Classic) | More templates later; single column on purpose for ATS |
| Cover letter builder | Deferred | A second document type: new state, form and PDF layout |
| Several saved resumes (one per job application) | Deferred | Changes how data is stored; needs a migration for resumes already saved in browsers |
| Several custom sections (#58) | Deferred | Same: changes the settings shape and saved data |
| Bold/links inside bullets | Deferred | Needs a text format in the PDF renderer and the parser |
| DOCX export | Deferred | A second renderer to keep in sync with the PDF |
| AI writing | Not planned | Needs a server or an API key; conflicts with "nothing leaves your browser" |
| Profile photo | Not planned | Hurts ATS parsing and invites bias |
