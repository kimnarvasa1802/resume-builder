import { ClipboardDocumentCheckIcon } from "@heroicons/react/24/outline";
import { BaseForm } from "components/ResumeForm/Form";
import { HighlighterMeter } from "components/HighlighterMeter";
import { useAppSelector } from "lib/redux/hooks";
import { selectResume } from "lib/redux/resumeSlice";
import { checkResume } from "lib/resume-check";

/** Score and fixes from rule-based checks. Runs in the browser as you type. */
export const ResumeCheckForm = () => {
  const resume = useAppSelector(selectResume);
  const { score, checks } = checkResume(resume);
  const toFix = checks.filter((c) => !c.passed).sort((a, b) => b.weight - a.weight);
  const passed = checks.filter((c) => c.passed);

  return (
    <BaseForm>
      <details>
        <summary className="flex cursor-pointer items-center gap-2 rounded-[3px]">
          <ClipboardDocumentCheckIcon className="h-5 w-5 shrink-0 text-ink/50" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-ink">Check your resume</h2>
          <span className="ml-auto text-sm font-semibold text-ink" data-testid="resume-score">
            {score}/100
          </span>
        </summary>
        <div className="mt-4 flex flex-col gap-4" aria-live="polite">
          <HighlighterMeter label="Resume score" value={score} />
          {toFix.length > 0 ? (
            <div>
              <h2 className="font-sans text-sm font-semibold text-ink">
                {toFix.length} {toFix.length === 1 ? "thing" : "things"} to improve
              </h2>
              <ul className="mt-2 flex flex-col gap-3" aria-label="Things to improve">
                {toFix.map((c) => (
                  <li key={c.id} className="border-l-2 border-redpen pl-3">
                    <p className="font-medium text-ink">{c.label}</p>
                    <p className="mt-0.5 text-sm text-pencil">{c.fix}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-ink">
              <span className="marker">Every check passes.</span> Read it once more out loud, then download it.
            </p>
          )}
          {passed.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-pencil">{passed.length} checks passed</summary>
              <ul className="mt-2 flex flex-col gap-1" aria-label="Checks passed">
                {passed.map((c) => (
                  <li key={c.id} className="text-ink">
                    <span className="mr-1.5 text-highlight" aria-hidden="true">✓</span>
                    {c.label}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <p className="text-sm text-pencil">
            Rules of thumb from recruiters, checked in your browser. They don&apos;t replace a
            read-through by a person.
          </p>
        </div>
      </details>
    </BaseForm>
  );
};
