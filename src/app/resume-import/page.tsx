"use client";
import { getHasUsedAppBefore } from "lib/redux/local-storage";
import { ResumeDropzone } from "components/ResumeDropzone";
import { useState } from "react";
import { useClientValue } from "lib/use-client-value";
import Link from "next/link";

export default function ImportResume() {
  const hasUsedAppBefore = useClientValue(getHasUsedAppBefore, false);
  const [hasAddedResume, setHasAddedResume] = useState(false);
  const onFileUrlChange = (fileUrl: string) => {
    setHasAddedResume(Boolean(fileUrl));
  };

  return (
    <main>
      <div className="paper mx-4 mt-10 max-w-2xl px-6 py-10 text-center sm:mx-auto sm:px-10 lg:mt-16">
        {!hasUsedAppBefore ? (
          <>
            <h1 className="text-2xl font-bold">
              Import data from an existing resume
            </h1>
            <ResumeDropzone
              onFileUrlChange={onFileUrlChange}
              className="mt-5"
            />
            {!hasAddedResume && (
              <>
                <OrDivider />
                <SectionWithHeadingAndCreateButton
                  heading="Don't have a resume yet?"
                  buttonText="Create from scratch"
                />
              </>
            )}
          </>
        ) : (
          <>
            {!hasAddedResume && (
              <>
                <SectionWithHeadingAndCreateButton
                  heading="You have data saved in browser from prior session"
                  buttonText="Continue where I left off"
                />
                <OrDivider />
              </>
            )}
            <h1 className="text-2xl font-bold">
              Override data with a new resume
            </h1>
            <ResumeDropzone
              onFileUrlChange={onFileUrlChange}
              className="mt-5"
            />
          </>
        )}
      </div>
    </main>
  );
}

const OrDivider = () => (
  <div className="flex items-center pb-6 pt-8" aria-hidden="true">
    <div className="flex-grow border-t border-rule" />
    <span className="mx-3 mt-[-2px] flex-shrink font-display text-lg italic text-pencil">or</span>
    <div className="flex-grow border-t border-rule" />
  </div>
);

const SectionWithHeadingAndCreateButton = ({
  heading,
  buttonText,
}: {
  heading: string;
  buttonText: string;
}) => {
  return (
    <>
      <p className="font-semibold text-ink">{heading}</p>
      <div className="mt-5">
        <Link
          href="/resume-builder"
          className="btn-primary"
        >
          {buttonText}
        </Link>
      </div>
    </>
  );
};
