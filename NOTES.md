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
