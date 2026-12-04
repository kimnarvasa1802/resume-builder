# Resume Builder

A free, private resume builder that runs entirely in your browser. It makes PDFs that hiring software (ATS) can read, imports and exports the [JSON Resume](https://jsonresume.org) format, and shows which keywords from a job post your resume is missing.

It is a revived and extended version of [OpenResume](https://github.com/xitanggg/open-resume) (9k ⭐), which stopped being updated in October 2024 with 149 open issues. I brought it up to date, fixed its most-requested issues, added features, and put automated tests and CI around it.

**Live:** https://resume.kimpose.com

![Builder with live PDF preview](docs/builder.png)

## What I changed

| | OpenResume (Oct 2024) | This version |
|---|---|---|
| Framework | Next.js 13.4, React 18 | Next.js 16, React 19 (static export) |
| PDF libraries | pdfjs 3, React-pdf 3 | pdfjs 6, React-pdf 4 |
| Known vulnerabilities (`npm audit`, shipped code) | 36 (6 critical), incl. CVE-2024-4367 in the PDF reader | **0** |
| Tests | 7 unit tests | 46 unit + 58 browser (Playwright) tests, run on every push |
| Accessibility | Not checked | axe (WCAG 2.1 AA) passes on every page; keyboard-only section reordering tested |
| Lint | ESLint 8 | ESLint 9 with React Compiler rules, 0 problems |
| Security headers | None | Content-Security-Policy, HSTS, nosniff and more; browser tests run under the same policy |
| Search | Title and description only | Per-page metadata, share image, sitemap, robots.txt, llms.txt, WebApplication + FAQPage structured data (tested) |

### Fixed upstream issues
- **#18, #12 JSON Resume import/export** (most requested, 14 👍). Export with one click and import into any JSON Resume tool, or bring a `resume.json` in. Certificates, awards, languages and other sections go into the custom section (**#1**, **#113**).
- **#13, #65, #132 Multi-page layout** (10 👍). Pages 2+ used to start at the paper edge, and jobs were split across pages. Now every page has margins, a job never splits, and headings never sit alone at the bottom.
- **#145 Parser can't read the builder's PDFs.** Covered by a round-trip test: build → download → parse.
- **#33** Location per job · **#124** Several websites · **#81** Any grade format (GPA, CGPA, "First Class") · **#17** A second template.

### New features
- **Check your resume.** A score out of 100 and a list of fixes: missing contact details, jobs without dates, too few bullets, bullets without numbers, weak starts like "Responsible for", "I/my", long bullets, leftover [placeholders].
- **Example bullets** for 12 roles, picked from the job title, added in one click, with [brackets] for your own facts.
- **Undo/redo and Start over** (which can itself be undone).
- **Copy text:** a plain-text version for online application forms. **Page count** next to the zoom.
- **Match a job description.** Paste a job post and see a match score with found and missing keywords. It runs in the browser with no AI and no network calls, and keeps tech names intact (C++, Node.js, CI/CD).
- **Five templates:** Modern, Classic (black and white), Banner (tinted header), Minimal and Compact, in any color. All are single column, and each one has its own ATS read-back test.
- **Template gallery** (`/templates`): every template drawn by the real PDF renderer, with a color preview; picking one keeps your saved resume.
- **Step-by-step builder:** Contact → Experience → Education → Projects → Skills → Extra → Design → Check & download, with a progress bar and the live preview always visible. An "All sections" switch shows everything on one page; the choice is remembered.
- **Cover letter builder** (`/cover-letter`): shares the resume's contact details, template and color so the two match; starts from an example with [brackets]; PDF download and plain-text copy.
- **Works on every screen size:** a sticky header with a phone menu, a footer, and an Edit / Preview switch on phones and tablets. Tests check that no page scrolls sideways from 320px to 1440px, and that a phone can download a resume PDF.
- **Support:** a [Ko-fi](https://ko-fi.com/kimgabriel) link in the header, footer and the builder's last step (a plain link: no third-party scripts).
- **Dark design:** an ink desk, dark section sheets and a white resume page; a yellow highlighter marks main actions and matched keywords.

| Job description match | Classic template |
|---|---|
| ![Job match](docs/job-match.png) | ![Classic template](docs/classic-template.png) |

### Bugs found along the way
- After the pdfjs upgrade the parser crashed (font names are no longer included by default).
- On the parser page, the built-in example could finish loading after your upload and overwrite your results.
- Images were broken on static hosting (no image optimizer).

## How it's tested
- **The ATS claim is tested, not assumed:** a Playwright test types a resume into the builder, downloads the PDF, extracts its text with pdfjs and checks that every field is there in reading order. It then uploads the same PDF to the app's parser and checks the parsed fields.
- A 3-page resume test checks the margins of every page and that no job is split.
- JSON Resume: unit tests for the date and field mapping, a lossless round trip, the official jsonresume sample file, and untrusted input (wrong types, oversized files).
- axe accessibility checks on all pages; keyboard-only reordering.
- GitHub Actions: lint → unit tests → build (type-checks) → browser tests.

## Privacy
There are no accounts and no server. Your resume lives in your browser's local storage, and uploaded PDFs and pasted job posts never leave your browser.

## Run it locally
```bash
npm install
npm run dev          # http://localhost:3000
npm run test:ci      # unit tests
npm run build && npm run test:e2e   # browser tests (uses your installed Google Chrome)
```

## Deploy
The build is a static site in `out/`, hosted on Cloudflare Pages:
```bash
npm run build
npx wrangler pages deploy out --project-name resume-builder
```

## Tech
Next.js 16 · React 19 · TypeScript · Redux Toolkit · Tailwind CSS · React-pdf · PDF.js · Jest · Playwright · axe-core · GitHub Actions · Cloudflare Pages

## Credits and license
Based on [OpenResume](https://github.com/xitanggg/open-resume) by [Xitang Zhao](https://github.com/xitanggg), designed by [Zhigang Wen](https://www.linkedin.com/in/imzhi). The original README is in [docs/ORIGINAL_README.md](docs/ORIGINAL_README.md). This project is not affiliated with the original authors.

Licensed under [AGPL-3.0](LICENSE), like the original. Maintained by [Kim Gabriel](https://portfolio.kimpose.com).
