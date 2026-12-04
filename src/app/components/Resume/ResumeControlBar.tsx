"use client";
import { useEffect, useState } from "react";
import { useSetDefaultScale } from "components/Resume/hooks";
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  CodeBracketIcon,
  ClipboardDocumentIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { useAppSelector } from "lib/redux/hooks";
import { selectResume } from "lib/redux/resumeSlice";
import { selectHeadingByForm, selectSettings } from "lib/redux/settingsSlice";
import { resumeToPlainText } from "lib/resume-to-plain-text";
import { countPdfPages } from "lib/count-pdf-pages";
import { toJsonResume } from "lib/json-resume";
import { usePDF } from "@react-pdf/renderer";
import dynamic from "next/dynamic";

const ResumeControlBar = ({
  scale,
  setScale,
  documentSize,
  document,
  fileName,
}: {
  scale: number;
  setScale: (scale: number) => void;
  documentSize: string;
  document: React.JSX.Element;
  fileName: string;
}) => {
  const { scaleOnResize, setScaleOnResize } = useSetDefaultScale({
    setScale,
    documentSize,
  });

  const [instance, update] = usePDF({ document });
  const resume = useAppSelector(selectResume);
  const customHeading = useAppSelector(selectHeadingByForm("custom"));
  const settings = useAppSelector(selectSettings);
  const [copyStatus, setCopyStatus] = useState<"" | "Copied" | "Couldn't copy">("");
  const [pages, setPages] = useState<number | null>(null);

  useEffect(() => {
    if (!instance.blob) return;
    let stale = false;
    countPdfPages(instance.blob).then((n) => !stale && setPages(n));
    return () => {
      stale = true;
    };
  }, [instance.blob]);

  const copyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(resumeToPlainText(resume, settings));
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Couldn't copy"); // e.g. clipboard permission denied
    }
    setTimeout(() => setCopyStatus(""), 2500);
  };

  const exportJson = () => {
    const json = JSON.stringify(toJsonResume(resume, customHeading), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const link = window.document.createElement("a");
    link.href = url;
    link.download = `${fileName}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Hook to update pdf when document changes
  useEffect(() => {
    update(document);
  }, [update, document]);

  return (
    <div className="sticky bottom-0 left-0 right-0 flex h-[var(--resume-control-bar-height)] items-center justify-center border-t border-rule bg-paper px-[var(--resume-padding)] text-sm text-pencil lg:justify-between">
      <div className="flex items-center gap-2">
        <MagnifyingGlassIcon className="h-5 w-5" aria-hidden="true" />
        <input
          type="range"
          aria-label="Preview zoom"
          min={0.5}
          max={1.5}
          step={0.01}
          value={scale}
          onChange={(e) => {
            setScaleOnResize(false);
            setScale(Number(e.target.value));
          }}
        />
        <div className="w-10">{`${Math.round(scale * 100)}%`}</div>
        <label className="hidden items-center gap-1 lg:flex">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4"
            checked={scaleOnResize}
            onChange={() => setScaleOnResize((prev) => !prev)}
          />
          <span className="select-none">Autoscale</span>
        </label>
        {pages !== null && (
          <span
            className="ml-2 whitespace-nowrap text-ink"
            data-testid="page-count"
            title={pages > 2 ? "Most recruiters expect one or two pages" : undefined}
          >
            {pages} {pages === 1 ? "page" : "pages"}
            {pages > 2 && <span className="text-redpen"> (long)</span>}
          </span>
        )}
      </div>
      <div className="ml-1 flex items-center gap-2 lg:ml-8">
        <span className="sr-only" aria-live="polite">{copyStatus}</span>
        <button
          type="button"
          className="btn-secondary"
          onClick={copyPlainText}
          aria-label="Copy text"
          title="Copy a plain-text version for online application forms"
        >
          {copyStatus === "Copied" ? (
            <CheckIcon className="h-4 w-4 text-highlight" aria-hidden="true" />
          ) : (
            <ClipboardDocumentIcon className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="hidden whitespace-nowrap 2xl:inline" aria-hidden="true">
            Copy text
          </span>
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={exportJson}
          aria-label="Export JSON"
          title="Save your data as a JSON Resume file to back up or import later"
        >
          <CodeBracketIcon className="h-4 w-4" aria-hidden="true" />
          <span className="hidden whitespace-nowrap 2xl:inline" aria-hidden="true">
            Export JSON
          </span>
        </button>
        <a
          className="btn-primary flex items-center gap-1.5 !px-3 !py-0.5 text-sm"
          href={instance.url!}
          download={fileName}
        >
          <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Download Resume</span>
        </a>
      </div>
    </div>
  );
};

/**
 * Load ResumeControlBar client side since it uses usePDF, which is a web specific API
 */
export const ResumeControlBarCSR = dynamic(
  () => Promise.resolve(ResumeControlBar),
  {
    ssr: false,
  }
);

export const ResumeControlBarBorder = () => (
  <div className="absolute bottom-[var(--resume-control-bar-height)] w-full border-t border-rule" />
);
