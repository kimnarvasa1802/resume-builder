import Link from "next/link";
import {
  DocumentTextIcon,
  EnvelopeIcon,
  CheckBadgeIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

const TOOLS = [
  {
    href: "/resume-builder",
    Icon: DocumentTextIcon,
    title: "Resume builder",
    text: "Fill it in one step at a time, or see every section at once. The PDF updates as you type.",
  },
  {
    href: "/cover-letter",
    Icon: EnvelopeIcon,
    title: "Cover letter",
    text: "A letter in the same template and color as your resume, with an example to start from.",
  },
  {
    href: "/resume-builder",
    Icon: CheckBadgeIcon,
    title: "Checker and job match",
    text: "A score with fixes, and the keywords from a job post that your resume is missing.",
  },
  {
    href: "/resume-parser",
    Icon: MagnifyingGlassIcon,
    title: "Resume parser",
    text: "Upload any PDF and see what hiring software can read from it.",
  },
];

export const Tools = () => (
  <section className="border-t border-rule py-16 lg:py-20">
    <h2 className="text-3xl font-bold">Everything for one application</h2>
    <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {TOOLS.map(({ href, Icon, title, text }) => (
        <li key={title}>
          <Link href={href} className="paper group flex h-full flex-col p-6 hover:border-ink/40">
            <Icon className="h-7 w-7 text-highlight" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-bold">
              <span className="group-hover:marker">{title}</span>
            </h3>
            <p className="mt-2 leading-relaxed text-pencil">{text}</p>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);
