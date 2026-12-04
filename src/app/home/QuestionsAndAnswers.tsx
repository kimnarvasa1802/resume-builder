import { Link } from "components/documentation";

const QAS = [
  {
    question: "What is this, and who made it?",
    answer: (
      <>
        <p>
          Resume Builder is based on{" "}
          <Link href="https://github.com/xitanggg/open-resume">OpenResume</Link>, an open-source resume builder
          and parser created by{" "}
          <Link href="https://github.com/xitanggg">Xitang Zhao</Link> and
          designed by{" "}
          <Link href="https://www.linkedin.com/in/imzhi">Zhigang Wen</Link>.
          The original project stopped being updated in 2024.
        </p>
        <p>
          This version is maintained by{" "}
          <Link href="https://portfolio.kimpose.com">Kim Gabriel</Link>. It is
          not affiliated with the original authors. Like the original, it is
          free and licensed under AGPL-3.0; the{" "}
          <Link href="https://github.com/kimnarvasa1802/resume-builder">source code is on GitHub</Link>.
        </p>
      </>
    ),
  },
  {
    question: "What's new in this version?",
    answer: (
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Import and export your resume as a{" "}
          <Link href="https://jsonresume.org">JSON Resume</Link> file, so your
          data works with other tools.
        </li>
        <li>
          Match a job description: see which keywords from a job post your
          resume has and which it&apos;s missing.
        </li>
        <li>
          Multi-page resumes: every page gets proper margins, and a job is never
          split across two pages.
        </li>
        <li>A Classic black-and-white template, a location for each job, and several website links.</li>
        <li>
          Tested: every build checks that downloaded PDFs have real text in
          reading order (what hiring software reads), and runs automated
          accessibility checks.
        </li>
        <li>Up to date: Next.js 16, React 19 and current PDF libraries, with security fixes.</li>
      </ul>
    ),
  },
  {
    question: "Is my data private?",
    answer: (
      <p>
        Yes. There is no sign-up, and everything you type, upload or paste stays
        in your browser. Your resume is saved in your browser&apos;s local
        storage, never on a server.
      </p>
    ),
  },
];

export const QuestionsAndAnswers = () => {
  return (
    <section className="grid gap-8 border-t border-rule py-16 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-20">
      <h2 className="text-3xl font-bold">Questions</h2>
      <div className="max-w-2xl divide-y divide-rule">
        {QAS.map(({ question, answer }) => (
          <div key={question} className="py-6 first:pt-0">
            <h3 className="text-xl font-bold leading-8">{question}</h3>
            <div className="mt-3 grid gap-3 leading-7 text-pencil">
              {answer}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
