"use client";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePDF } from "@react-pdf/renderer";
import { ArrowDownTrayIcon, ClipboardDocumentIcon, CheckIcon } from "@heroicons/react/24/outline";
import { ResumeIframeCSR } from "components/Resume/ResumeIFrame";
import { ResumeControlBarBorder } from "components/Resume/ResumeControlBar";
import { useSetDefaultScale } from "components/Resume/hooks";
import { CoverLetterPDF } from "components/CoverLetter/CoverLetterPDF";
import { FlexboxSpacer } from "components/FlexboxSpacer";
import { useAppSelector } from "lib/redux/hooks";
import { selectProfile } from "lib/redux/resumeSlice";
import { selectSettings } from "lib/redux/settingsSlice";
import { selectCoverLetter, toParagraphs } from "lib/redux/coverLetterSlice";
import {
  useRegisterReactPDFFont,
  useRegisterReactPDFHyphenationCallback,
} from "components/fonts/hooks";

const ControlBar = ({
  document,
  fileName,
  plainText,
  setScale,
  documentSize,
}: {
  document: React.JSX.Element;
  fileName: string;
  plainText: string;
  setScale: (scale: number) => void;
  documentSize: string;
}) => {
  useSetDefaultScale({ setScale, documentSize });
  const [instance, update] = usePDF({ document });
  const [copied, setCopied] = useState("");
  useEffect(() => {
    update(document);
  }, [update, document]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied("Copied");
    } catch {
      setCopied("Couldn't copy");
    }
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <div className="sticky bottom-0 left-0 right-0 flex w-0 min-w-full h-[var(--resume-control-bar-height)] items-center justify-end gap-2 border-t border-rule bg-paper px-[var(--resume-padding)] text-sm text-pencil">
      <span className="sr-only" aria-live="polite">{copied}</span>
      <button type="button" className="btn-secondary" onClick={copy} title="Copy the letter as plain text, for application forms">
        {copied === "Copied" ? (
          <CheckIcon className="h-4 w-4 text-highlight" aria-hidden="true" />
        ) : (
          <ClipboardDocumentIcon className="h-4 w-4" aria-hidden="true" />
        )}
        Copy text
      </button>
      <a
        className="btn-primary flex items-center gap-1.5 !px-3 !py-0.5 text-sm"
        href={instance.url!}
        download={fileName}
      >
        <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
        <span className="whitespace-nowrap">Download Cover Letter</span>
      </a>
    </div>
  );
};
const ControlBarCSR = dynamic(() => Promise.resolve(ControlBar), { ssr: false });

export const CoverLetterPreview = () => {
  const [scale, setScale] = useState(0.8);
  const profile = useAppSelector(selectProfile);
  const settings = useAppSelector(selectSettings);
  const letter = useAppSelector(selectCoverLetter);
  const document = useMemo(
    () => <CoverLetterPDF profile={profile} letter={letter} settings={settings} isPDF={true} />,
    [profile, letter, settings]
  );
  const plainText = [
    `Dear ${letter.recipient.trim() || "Hiring Manager"},`,
    ...toParagraphs(letter.body),
    `${letter.closing}\n${profile.name}`,
  ].join("\n\n");

  useRegisterReactPDFFont();
  useRegisterReactPDFHyphenationCallback(settings.fontFamily);

  return (
    <div className="relative flex justify-center lg:justify-start">
      <FlexboxSpacer maxWidth={50} className="hidden lg:block" />
      <div className="relative bg-[#090E1A]">
        <section className="h-[calc(100dvh-var(--top-nav-bar-height)-var(--resume-control-bar-height)-var(--mobile-pane-bar-height))] overflow-auto p-3 lg:h-[calc(100dvh-var(--top-nav-bar-height)-var(--resume-control-bar-height))] lg:overflow-hidden lg:p-[var(--resume-padding)]">
          <ResumeIframeCSR documentSize={settings.documentSize} scale={scale}>
            <CoverLetterPDF profile={profile} letter={letter} settings={settings} />
          </ResumeIframeCSR>
        </section>
        <ControlBarCSR
          document={document}
          fileName={`${profile.name || "My"} - Cover Letter`}
          plainText={plainText}
          setScale={setScale}
          documentSize={settings.documentSize}
        />
      </div>
      <ResumeControlBarBorder />
    </div>
  );
};
