"use client";
import { useEffect, useRef } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { cx } from "lib/cx";

export interface BuilderStep {
  id: string;
  label: string;
  render: () => React.ReactNode;
}

/** One section at a time, with a progress list you can also jump around in */
export const BuilderSteps = ({
  steps,
  stepIdx,
  setStepIdx,
}: {
  steps: BuilderStep[];
  stepIdx: number;
  setStepIdx: (idx: number) => void;
}) => {
  const step = steps[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);

  // Move focus to the new step for keyboard and screen reader users (not on first load)
  useEffect(() => {
    if (hasMoved.current) headingRef.current?.focus();
  }, [stepIdx]);

  const go = (idx: number) => {
    hasMoved.current = true;
    setStepIdx(idx);
  };

  return (
    <>
      <nav aria-label="Builder steps">
        {/* Phones: one row you can swipe; wider screens: wraps */}
        <ol className="-mx-1 flex gap-x-1 gap-y-2 overflow-x-auto whitespace-nowrap pb-1 text-sm md:flex-wrap md:overflow-visible">
          {steps.map((s, idx) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => go(idx)}
                aria-current={idx === stepIdx ? "step" : undefined}
                className={cx(
                  "flex items-center gap-1.5 rounded-[3px] px-2 py-1",
                  idx === stepIdx ? "text-ink" : "text-pencil hover:text-ink"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    "flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold",
                    idx === stepIdx
                      ? "bg-highlight text-onhighlight"
                      : idx < stepIdx
                        ? "bg-ink/70 text-paper"
                        : "border border-rule"
                  )}
                >
                  {idx + 1}
                </span>
                <span className={cx(idx === stepIdx && "font-semibold")}>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
        {/* Thin progress line */}
        <div className="mt-3 h-1 rounded-full bg-rule" aria-hidden="true">
          <div
            className="h-1 rounded-full bg-highlight transition-[width] duration-300"
            style={{ width: `${((stepIdx + 1) / steps.length) * 100}%` }}
          />
        </div>
      </nav>

      <h2 ref={headingRef} tabIndex={-1} className="sr-only">
        Step {stepIdx + 1} of {steps.length}: {step.label}
      </h2>
      <div key={step.id} className="flex flex-col gap-8">
        {step.render()}
      </div>

      <div className="flex items-center justify-between">
        {!isFirst ? (
          <button type="button" className="btn-secondary" onClick={() => go(stepIdx - 1)}>
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
        ) : (
          <span />
        )}
        {!isLast && (
          <button type="button" className="btn-primary flex items-center gap-1.5" onClick={() => go(stepIdx + 1)}>
            Next: {steps[stepIdx + 1].label}
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
};
