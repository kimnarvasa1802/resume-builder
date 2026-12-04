import { Link } from "components/documentation";
import { SITE_URL } from "lib/constants";

/**
 * One source for the visible FAQ and its FAQPage structured data, so they can't drift apart.
 * A text run is a string or a link; a block is a paragraph or a bullet list.
 */
type Run = string | { text: string; href: string };
type Block = { p: Run[] } | { ul: Run[][] };
type QA = { question: string; answer: Block[] };

export const QAS: QA[] = [
  {
    question: "Is this resume builder really free?",
    answer: [
      {
        p: [
          "Yes. There is no paywall, no watermark and no trial. You can download your resume as a PDF, a JSON Resume file or plain text as often as you like.",
        ],
      },
    ],
  },
  {
    question: "Will my resume work with applicant tracking systems (ATS)?",
    answer: [
      {
        p: [
          "The layouts are single column, and the PDF has real, selectable text. Every release is tested by downloading a PDF and reading its text back in order, the way hiring software does. You can also check any PDF with the ",
          { text: "resume parser", href: "/resume-parser" },
          ".",
        ],
      },
    ],
  },
  {
    question: "Is my data private?",
    answer: [
      {
        p: [
          "Yes. There is no sign-up, and everything you type, upload or paste stays in your browser. Your resume is saved in your browser's local storage, never on a server.",
        ],
      },
    ],
  },
  {
    question: "What can it do?",
    answer: [
      {
        ul: [
          ["Edit step by step or all at once, with a live PDF preview, in five templates (Modern, Classic, Banner, Minimal, Compact), any color, Letter or A4."],
          [
            "Write a ",
            { text: "cover letter", href: "/cover-letter" },
            " that matches your resume's template and color.",
          ],
          ["Check your resume: a score and a list of fixes, like missing contact details or bullets without numbers."],
          ["Match a job description: see which keywords from a job post your resume has and which it's missing."],
          ["Start bullets from example phrases for common roles, then make them your own."],
          [
            "Import and export ",
            { text: "JSON Resume", href: "https://jsonresume.org" },
            " files, and copy a plain-text version for online application forms.",
          ],
          ["Multi-page resumes keep every job together on one page, with proper margins."],
        ],
      },
    ],
  },
  {
    question: "Can I make a cover letter too?",
    answer: [
      {
        p: [
          "Yes. The ",
          { text: "cover letter builder", href: "/cover-letter" },
          " reuses your name and contact details and your resume's template and color, so the two look like a set. Start from an example with [brackets] for your own facts, then download a PDF or copy the text.",
        ],
      },
    ],
  },
  {
    question: "Who made it?",
    answer: [
      {
        p: [
          "Resume Builder is based on ",
          { text: "OpenResume", href: "https://github.com/xitanggg/open-resume" },
          ", an open-source resume builder and parser created by ",
          { text: "Xitang Zhao", href: "https://github.com/xitanggg" },
          " and designed by ",
          { text: "Zhigang Wen", href: "https://www.linkedin.com/in/imzhi" },
          ". The original project stopped being updated in 2024.",
        ],
      },
      {
        p: [
          "This version is maintained by ",
          { text: "Kim Gabriel", href: "https://portfolio.kimpose.com" },
          " and is not affiliated with the original authors. Like the original, it is free and licensed under AGPL-3.0; the ",
          { text: "source code is on GitHub", href: "https://github.com/kimnarvasa1802/resume-builder" },
          ".",
        ],
      },
    ],
  },
];

const runText = (r: Run) => (typeof r === "string" ? r : r.text);
const blockText = (b: Block) =>
  "p" in b ? b.p.map(runText).join("") : b.ul.map((li) => li.map(runText).join("")).join(" ");

const RunView = ({ run }: { run: Run }) =>
  typeof run === "string" ? <>{run}</> : <Link href={run.href}>{run.text}</Link>;

export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  url: SITE_URL + "/",
  mainEntity: QAS.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer.map(blockText).join(" ") },
  })),
};

export const QuestionsAndAnswers = () => (
  <section id="faq" className="grid gap-8 border-t border-rule py-16 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-20">
    <h2 className="text-3xl font-bold">Questions</h2>
    <div className="max-w-2xl divide-y divide-rule">
      {QAS.map(({ question, answer }) => (
        <div key={question} className="py-6 first:pt-0">
          <h3 className="text-xl font-bold leading-8">{question}</h3>
          <div className="mt-3 grid gap-3 leading-7 text-pencil">
            {answer.map((block, i) =>
              "p" in block ? (
                <p key={i}>
                  {block.p.map((run, j) => (
                    <RunView key={j} run={run} />
                  ))}
                </p>
              ) : (
                <ul key={i} className="list-disc space-y-1 pl-5">
                  {block.ul.map((li, j) => (
                    <li key={j}>
                      {li.map((run, k) => (
                        <RunView key={k} run={run} />
                      ))}
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  </section>
);
