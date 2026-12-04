"use client";
import { ResumeIframeCSR } from "components/Resume/ResumeIFrame";
import { ResumePDF } from "components/Resume/ResumePDF";
import { initialSettings } from "lib/redux/settingsSlice";
import { END_HOME_RESUME } from "home/constants";

/** A template drawn by the real PDF renderer with a sample resume, as a thumbnail */
export const TemplatePreview = ({
  template,
  themeColor = initialSettings.themeColor,
  scale = 0.36,
}: {
  template: string;
  themeColor?: string;
  scale?: number;
}) => (
  <div aria-hidden="true" className="pointer-events-none select-none">
    <ResumeIframeCSR documentSize="Letter" scale={scale}>
      <ResumePDF
        resume={END_HOME_RESUME}
        settings={{ ...initialSettings, template, themeColor }}
      />
    </ResumeIframeCSR>
  </div>
);
