import Link from "next/link";
import { AutoTypingResume } from "home/AutoTypingResume";

export const Hero = () => (
  <section className="grid grid-cols-1 items-center gap-12 pb-16 pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pb-24 lg:pt-20">
    <div className="max-w-xl">
      <h1 className="text-4xl font-bold leading-[1.12] tracking-tight lg:text-[3.4rem]">
        A resume that reads well to recruiters and to hiring software.
      </h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-pencil">
        Fill in a form, watch the PDF update as you type, and download it. Free,
        no sign-up, and your data never leaves your browser.
      </p>
      <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link href="/resume-import" className="btn-primary text-lg">
          Create your resume
        </Link>
        <Link
          href="/templates"
          className="font-medium text-ink underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink"
        >
          Browse templates
        </Link>
        <Link
          href="/resume-parser"
          className="font-medium text-ink underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink"
        >
          Check a resume you already have
        </Link>
      </div>
    </div>
    <figure className="mx-auto min-w-0 max-w-full lg:mx-0">
      {/* The resume sits on the desk like a printed page */}
      <div className="paper overflow-hidden lg:-rotate-1">
        <AutoTypingResume />
      </div>
      <figcaption className="mt-4 text-center text-sm text-pencil lg:text-left">
        The real PDF renderer, typing out a sample resume.
      </figcaption>
    </figure>
  </section>
);
