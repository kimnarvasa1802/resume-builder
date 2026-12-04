import { useState } from "react";
import { LockClosedIcon } from "@heroicons/react/24/solid";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { parseResumeFromPdf } from "lib/parse-resume-from-pdf";
import {
  getHasUsedAppBefore,
  saveStateToLocalStorage,
  loadStateFromLocalStorage,
} from "lib/redux/local-storage";
import { type ShowForm, initialSettings } from "lib/redux/settingsSlice";
import { useRouter } from "next/navigation";
import addPdfSrc from "public/assets/add-pdf.svg";
import Image from "next/image";
import { cx } from "lib/cx";
import { deepClone } from "lib/deep-clone";
import { fromJsonResume, JsonResumeError } from "lib/json-resume";
import type { Resume } from "lib/redux/types";

const MAX_JSON_BYTES = 1024 * 1024;

const defaultFileState = {
  name: "",
  size: 0,
  fileUrl: "",
};

export const ResumeDropzone = ({
  onFileUrlChange,
  className,
  playgroundView = false,
}: {
  onFileUrlChange: (fileUrl: string) => void;
  className?: string;
  playgroundView?: boolean;
}) => {
  const [file, setFile] = useState(defaultFileState);
  const [isHoveredOnDropzone, setIsHoveredOnDropzone] = useState(false);
  const [hasNonPdfFile, setHasNonPdfFile] = useState(false);
  const [importError, setImportError] = useState("");
  const router = useRouter();

  const hasFile = Boolean(file.name);
  const isJson = file.name.toLowerCase().endsWith(".json");
  // The parser playground only reads PDFs; the importer also takes JSON Resume files
  const isAccepted = (name: string) =>
    name.toLowerCase().endsWith(".pdf") ||
    (!playgroundView && name.toLowerCase().endsWith(".json"));

  const setNewFile = (newFile: File) => {
    if (file.fileUrl) {
      URL.revokeObjectURL(file.fileUrl);
    }

    const { name, size } = newFile;
    const fileUrl = URL.createObjectURL(newFile);
    setFile({ name, size, fileUrl });
    setImportError("");
    onFileUrlChange(fileUrl);
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const newFile = event.dataTransfer.files[0];
    if (newFile && isAccepted(newFile.name)) {
      setHasNonPdfFile(false);
      setNewFile(newFile);
    } else {
      setHasNonPdfFile(true);
    }
    setIsHoveredOnDropzone(false);
  };

  const onInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFile = files[0];
    if (!newFile) return;
    if (!isAccepted(newFile.name)) return setHasNonPdfFile(true);
    setHasNonPdfFile(false);
    setNewFile(newFile);
  };

  const onRemove = () => {
    setFile(defaultFileState);
    onFileUrlChange("");
  };

  const readJsonResume = async (): Promise<{ resume: Resume; customHeading: string } | null> => {
    if (file.size > MAX_JSON_BYTES) {
      setImportError("This file is too large for a resume (over 1 MB).");
      return null;
    }
    try {
      return fromJsonResume(JSON.parse(await (await fetch(file.fileUrl)).text()));
    } catch (e) {
      setImportError(
        e instanceof JsonResumeError ? e.message : "This file isn't valid JSON."
      );
      return null;
    }
  };

  const onImportClick = async () => {
    const json = isJson ? await readJsonResume() : null;
    if (isJson && !json) return;
    const resume = json ? json.resume : await parseResumeFromPdf(file.fileUrl);
    const settings = deepClone(initialSettings);

    // Set formToShow settings based on uploaded resume if users have used the app before
    if (getHasUsedAppBefore()) {
      const sections = Object.keys(settings.formToShow) as ShowForm[];
      const sectionToFormToShow: Record<ShowForm, boolean> = {
        workExperiences: resume.workExperiences.length > 0,
        educations: resume.educations.length > 0,
        projects: resume.projects.length > 0,
        skills: resume.skills.descriptions.length > 0,
        custom: resume.custom.descriptions.length > 0,
      };
      for (const section of sections) {
        settings.formToShow[section] = sectionToFormToShow[section];
      }
    }

    if (json && resume.custom.descriptions.length > 0) {
      settings.formToShow.custom = true;
      settings.formToHeading.custom = json.customHeading;
    }

    // Keep anything else already saved (e.g. a cover letter); only the resume is replaced
    saveStateToLocalStorage({ ...loadStateFromLocalStorage(), resume, settings });
    router.push("/resume-builder");
  };

  return (
    <div
      className={cx(
        "flex justify-center rounded-[3px] border-2 border-dashed border-rule bg-paper px-6",
        isHoveredOnDropzone && "border-ink bg-highlight/20",
        playgroundView ? "pb-6 pt-4" : "py-12",
        className
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setIsHoveredOnDropzone(true);
      }}
      onDragLeave={() => setIsHoveredOnDropzone(false)}
      onDrop={onDrop}
    >
      <div
        className={cx(
          "text-center",
          playgroundView ? "space-y-2" : "space-y-3"
        )}
      >
        {!playgroundView && (
          <Image
            src={addPdfSrc}
            className="mx-auto h-14 w-14"
            alt="Add pdf"
            aria-hidden="true"
            priority
          />
        )}
        {!hasFile ? (
          <>
            <p
              className={cx(
                "pt-3 text-ink",
                !playgroundView && "text-lg font-semibold"
              )}
            >
              {playgroundView
                ? "Browse a pdf file or drop it here"
                : "Browse a pdf or JSON Resume file, or drop it here"}
            </p>
            <p className="flex justify-center text-sm text-pencil">
              <LockClosedIcon className="mr-1 mt-1 h-3 w-3 text-pencil" aria-hidden="true" />
              File data is used locally and never leaves your browser
            </p>
          </>
        ) : (
          <div className="flex items-center justify-center gap-3 pt-3">
            <div className="pl-7 font-semibold text-ink">
              {file.name} - {getFileSizeString(file.size)}
            </div>
            <button
              type="button"
              className="rounded-[3px] p-1 text-pencil hover:bg-desk hover:text-ink"
              title="Remove file"
              onClick={onRemove}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
        )}
        <div className="pt-4">
          {!hasFile ? (
            <>
              <label
                className={cx(
                  "within-outline-theme-purple inline-block cursor-pointer rounded-[3px] border-2 border-ink px-5 py-2 font-semibold",
                  playgroundView ? "bg-paper text-ink" : "bg-ink text-paper"
                )}
              >
                Browse file
                <input
                  type="file"
                  className="sr-only"
                  accept={playgroundView ? ".pdf" : ".pdf,.json"}
                  onChange={onInputChange}
                />
              </label>
              {hasNonPdfFile && (
                <p className="mt-6 text-red-400" role="alert">
                  {playgroundView
                    ? "Only pdf file is supported"
                    : "Only pdf and JSON Resume (.json) files are supported"}
                </p>
              )}
            </>
          ) : (
            <>
              {!playgroundView && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onImportClick}
                >
                  Import and continue
                </button>
              )}
              {importError && (
                <p className="mt-6 text-red-500" role="alert">
                  {importError}
                </p>
              )}
              {!isJson && (
                <p className={cx("text-pencil", !playgroundView && "mt-6")}>
                  Note: {!playgroundView ? "Import" : "Parser"} works best on
                  single column resume
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const getFileSizeString = (fileSizeB: number) => {
  const fileSizeKB = fileSizeB / 1024;
  const fileSizeMB = fileSizeKB / 1024;
  if (fileSizeKB < 1000) {
    return fileSizeKB.toPrecision(3) + " KB";
  } else {
    return fileSizeMB.toPrecision(3) + " MB";
  }
};
