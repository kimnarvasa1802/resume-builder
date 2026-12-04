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
        <summary className="flex cursor-pointer items-center gap-2 rounded-[3px]">
          <BriefcaseIcon className="h-5 w-5 shrink-0 text-ink/50" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-ink">
            Match a job description
          </h1>
          <span className="text-sm text-pencil">(optional)</span>
        </summary>
        <div className="mt-4 flex flex-col gap-4">
          <label className="text-sm font-semibold text-ink">
            Job description
            <textarea
              className="mt-1 block h-32 w-full resize-y rounded-[3px] border border-rule bg-paper px-3 py-2 text-sm font-normal text-ink outline-none placeholder:text-[#8a93a6] focus:border-ink focus:ring-1 focus:ring-ink"
              placeholder="Paste the job post here. It stays in your browser."
              maxLength={MAX_JOB_DESCRIPTION}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </label>
          {hasResult && (
            <div aria-live="polite" className="flex flex-col gap-4">
              <div>
                <p className="text-ink">
                  <span data-testid="job-match-summary">
                    Your resume has {found.length} of{" "}
                    {found.length + missing.length} keywords from this job post.
                  </span>
                </p>
                {/* Highlighter bar: how much of the job post is covered */}
                <div
                  className="mt-2 h-3 overflow-hidden rounded-[2px] border border-ink bg-paper"
                  role="meter"
                  aria-label="Keyword match"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={score}
                  aria-valuetext={`${score}%`}
                >
                  <div
                    className="h-full bg-highlight transition-[width] duration-300"
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
              <KeywordList title="Missing: add the ones you really have" keywords={missing} isFound={false} />
              <KeywordList title="Found" keywords={found} isFound={true} />
              <p className="text-sm text-pencil">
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

// Found words look highlighted; missing words get a red-pen underline, like a proofread page
const KeywordList = ({ title, keywords, isFound }: { title: string; keywords: string[]; isFound: boolean }) =>
  keywords.length > 0 && (
    <div>
      <h2 className="font-sans text-sm font-semibold text-ink">{title}</h2>
      <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1.5" aria-label={title}>
        {keywords.map((k) => (
          <li
            key={k}
            className={cx(
              "text-[0.95rem]",
              isFound
                ? "marker text-ink"
                : "text-ink underline decoration-redpen decoration-wavy decoration-[1.5px] underline-offset-4"
            )}
          >
            {k}
          </li>
        ))}
      </ul>
    </div>
  );
