"use client";
import Link from "next/link";
import { BaseForm } from "components/ResumeForm/Form";
import { Input, Textarea } from "components/ResumeForm/Form/InputGroup";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import {
  changeCoverLetter,
  selectCoverLetter,
  starterLetter,
  type CoverLetter,
} from "lib/redux/coverLetterSlice";
import { EnvelopeIcon, SparklesIcon } from "@heroicons/react/24/outline";

export const CoverLetterForm = () => {
  const letter = useAppSelector(selectCoverLetter);
  const dispatch = useAppDispatch();
  const change = (field: keyof CoverLetter, value: string) =>
    dispatch(changeCoverLetter({ field, value }));

  const today = () =>
    new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  return (
    <BaseForm>
      <div className="flex items-center gap-2">
        <EnvelopeIcon className="h-6 w-6 text-pencil" aria-hidden="true" />
        <h2 className="text-lg font-semibold tracking-wide text-ink">Letter</h2>
      </div>
      <div className="grid grid-cols-6 gap-3">
        <Input
          label="Job title"
          labelClassName="col-span-full sm:col-span-3"
          name="jobTitle"
          placeholder="Frontend Developer"
          value={letter.jobTitle}
          onChange={change}
        />
        <Input
          label="Company"
          labelClassName="col-span-full sm:col-span-3"
          name="company"
          placeholder="Acme Corp"
          value={letter.company}
          onChange={change}
        />
        <Input
          label="Hiring manager (optional)"
          labelClassName="col-span-full sm:col-span-3"
          name="recipient"
          placeholder="Jordan Lee"
          value={letter.recipient}
          onChange={change}
        />
        <div className="col-span-full sm:col-span-3">
          <Input
            label="Date"
            name="date"
            placeholder="December 4, 2026"
            value={letter.date}
            onChange={change}
          />
          {!letter.date && (
            <button
              type="button"
              className="mt-1 text-sm text-pencil underline underline-offset-2 hover:text-ink"
              onClick={() => change("date", today())}
            >
              Use today&apos;s date
            </button>
          )}
        </div>
        <div className="col-span-full">
          <Textarea
            label="Letter"
            name="body"
            placeholder="Leave a blank line between paragraphs."
            value={letter.body}
            onChange={change}
          />
          <p className="mt-1 text-sm text-pencil">
            Leave a blank line between paragraphs. Three or four short paragraphs fit on one page.
          </p>
          {!letter.body.trim() && (
            <button
              type="button"
              className="btn-secondary mt-3"
              onClick={() => change("body", starterLetter(letter.jobTitle, letter.company))}
            >
              <SparklesIcon className="h-4 w-4" aria-hidden="true" />
              Start from an example
            </button>
          )}
        </div>
        <Input
          label="Closing"
          labelClassName="col-span-full sm:col-span-3"
          name="closing"
          placeholder="Sincerely,"
          value={letter.closing}
          onChange={change}
        />
      </div>
      <p className="text-sm text-pencil">
        Your name and contact details come from your resume, and the letter uses the
        resume&apos;s template and color so they match.{" "}
        <Link href="/resume-builder" className="text-ink underline underline-offset-2">
          Edit the resume
        </Link>
      </p>
    </BaseForm>
  );
};
