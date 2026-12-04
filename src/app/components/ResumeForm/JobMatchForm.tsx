import { useState } from "react";
import { BriefcaseIcon } from "@heroicons/react/24/outline";
import { BaseForm } from "components/ResumeForm/Form";
import { useAppSelector } from "lib/redux/hooks";
import { selectResume } from "lib/redux/resumeSlice";
import { matchKeywords, resumeToText } from "lib/keyword-match";
import { cx } from "lib/cx";

const MAX_JOB_DESCRIPTION = 20_000;

/** Paste a job post and see which of its keywords the resume has and misses. Runs in the browser. */
export const JobMatchForm = () => {
  const resume = useAppSelector(selectResume);
  const [jobDescription, setJobDescription] = useState("");
  const { found, missing, score } = matchKeywords(jobDescription, resumeToText(resume));
  const hasResult = found.length + missing.length > 0;

  return (
    <BaseForm>
      <details>
        <summary className="flex cursor-pointer items-center gap-2 rounded-md">
          <BriefcaseIcon className="h-6 w-6 text-gray-600" aria-hidden="true" />
          <h1 className="text-lg font-semibold tracking-wide text-gray-900">
            Match a job description
          </h1>
          <span className="text-sm text-gray-500">(optional)</span>
        </summary>
        <div className="mt-4 flex flex-col gap-3">
          <label className="text-base font-medium text-gray-700">
            Job description
            <textarea
              className="mt-1 block h-32 w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm font-normal text-gray-900 shadow-sm outline-none"
              placeholder="Paste the job post here. It stays in your browser."
              maxLength={MAX_JOB_DESCRIPTION}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </label>
          {hasResult && (
            <div aria-live="polite" className="flex flex-col gap-3">
              <p className="text-gray-900">
                <span className="text-2xl font-bold">{score}%</span>{" "}
                <span data-testid="job-match-summary">
                  {found.length} of {found.length + missing.length} keywords
                  found
                </span>
              </p>
              <KeywordList title="Missing: add the ones you really have" keywords={missing} isFound={false} />
              <KeywordList title="Found" keywords={found} isFound={true} />
              <p className="text-sm text-gray-500">
                Only add keywords that are true for you. Hiring software and
                recruiters both read the result.
              </p>
            </div>
          )}
        </div>
      </details>
    </BaseForm>
  );
};

const KeywordList = ({ title, keywords, isFound }: { title: string; keywords: string[]; isFound: boolean }) =>
  keywords.length > 0 && (
    <div>
      <h2 className="text-sm font-semibold text-gray-700">{title}</h2>
      <ul className="mt-1 flex flex-wrap gap-1.5" aria-label={title}>
        {keywords.map((k) => (
          <li
            key={k}
            className={cx(
              "rounded-full px-2.5 py-0.5 text-sm",
              isFound ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"
            )}
          >
            {isFound ? "✓ " : "+ "}
            {k}
          </li>
        ))}
      </ul>
    </div>
  );
