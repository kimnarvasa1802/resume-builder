"use client";
import { useState } from "react";
import Link from "next/link";
import { useShowPane } from "components/EditorLayout";
import { KOFI_URL } from "lib/constants";
import {
  useAppSelector,
  useSaveStateToLocalStorageOnChange,
  useSetInitialStore,
} from "lib/redux/hooks";
import { ShowForm, selectFormsOrder } from "lib/redux/settingsSlice";
import { ProfileForm } from "components/ResumeForm/ProfileForm";
import { WorkExperiencesForm } from "components/ResumeForm/WorkExperiencesForm";
import { EducationsForm } from "components/ResumeForm/EducationsForm";
import { ProjectsForm } from "components/ResumeForm/ProjectsForm";
import { SkillsForm } from "components/ResumeForm/SkillsForm";
import { ThemeForm } from "components/ResumeForm/ThemeForm";
import { CustomForm } from "components/ResumeForm/CustomForm";
import { JobMatchForm } from "components/ResumeForm/JobMatchForm";
import { ResumeCheckForm } from "components/ResumeForm/ResumeCheckForm";
import { EditToolbar } from "components/ResumeForm/EditToolbar";
import { BuilderSteps, type BuilderStep } from "components/ResumeForm/BuilderSteps";
import { FlexboxSpacer } from "components/FlexboxSpacer";
import { useClientValue } from "lib/use-client-value";
import { cx } from "lib/cx";

const formTypeToComponent: { [type in ShowForm]: () => React.JSX.Element } = {
  workExperiences: WorkExperiencesForm,
  educations: EducationsForm,
  projects: ProjectsForm,
  skills: SkillsForm,
  custom: CustomForm,
};

const FORM_TO_STEP_LABEL: { [type in ShowForm]: string } = {
  workExperiences: "Experience",
  educations: "Education",
  projects: "Projects",
  skills: "Skills",
  custom: "Extra",
};

// A UI preference, not part of the resume, so it has its own key (and isn't undoable)
const VIEW_KEY = "resume-builder-view";
type View = "steps" | "all";
const readView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === "all" ? "all" : "steps";
  } catch {
    return "steps";
  }
};

const ReadyCard = () => {
  const showPane = useShowPane();
  return (
    <div className="paper p-6">
      <p className="font-semibold text-ink">Ready?</p>
      <p className="mt-1 text-pencil">
        Use <span className="font-semibold text-ink">Download Resume</span> under the preview.
        Then write a cover letter in the same style.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-primary !px-4 !py-1.5 text-sm lg:hidden" onClick={() => showPane("preview")}>
          Preview & download
        </button>
        <Link href="/cover-letter" className="btn-secondary">
          Write a cover letter
        </Link>
      </div>
      <p className="mt-5 border-t border-rule pt-4 text-sm text-pencil">
        This builder is free with no ads.{" "}
        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#FFB3B3] underline underline-offset-2 hover:text-ink">
          Buy me a coffee on Ko-fi
        </a>{" "}
        if it helped.
      </p>
    </div>
  );
};

export const ResumeForm = () => {
  useSetInitialStore();
  useSaveStateToLocalStorageOnChange();

  const formsOrder = useAppSelector(selectFormsOrder);
  const [isHover, setIsHover] = useState(false);
  const savedView = useClientValue(readView, "steps");
  const [chosenView, setChosenView] = useState<View | null>(null);
  const view = chosenView ?? savedView;
  // The current step is kept by id, so reordering sections keeps you on the one you were editing
  const [stepId, setStepId] = useState("profile");

  const changeView = (next: View) => {
    setChosenView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Private mode: the choice just isn't remembered
    }
  };

  const steps: BuilderStep[] = [
    { id: "profile", label: "Contact", render: () => <ProfileForm /> },
    ...formsOrder.map((form) => {
      const Component = formTypeToComponent[form];
      return { id: form, label: FORM_TO_STEP_LABEL[form], render: () => <Component /> };
    }),
    { id: "design", label: "Design", render: () => <ThemeForm /> },
    {
      id: "finish",
      label: "Check & download",
      render: () => (
        <>
          <ResumeCheckForm />
          <JobMatchForm />
          <ReadyCard />
        </>
      ),
    },
  ];

  return (
    <div
      className={cx(
        "flex justify-center scrollbar-thin scrollbar-track-gray-100 lg:h-[calc(100dvh-var(--top-nav-bar-height))] lg:justify-end lg:overflow-y-scroll",
        isHover ? "scrollbar-thumb-gray-200" : "scrollbar-thumb-gray-100"
      )}
      onMouseOver={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <section className="flex w-full min-w-0 max-w-2xl flex-col gap-8 p-[var(--resume-padding)]">
        <h1 className="sr-only">Resume builder</h1>
        <EditToolbar />
        <div
          role="group"
          aria-label="Builder view"
          className="-mb-4 flex gap-1 self-start rounded-[3px] border border-rule p-0.5 text-sm"
        >
          {(
            [
              ["steps", "Step by step"],
              ["all", "All sections"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => changeView(value)}
              className={cx(
                "rounded-[2px] px-3 py-1 font-medium",
                view === value ? "bg-highlight text-onhighlight" : "text-pencil hover:text-ink"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {view === "steps" ? (
          <BuilderSteps
            steps={steps}
            stepIdx={Math.max(0, steps.findIndex((s) => s.id === stepId))}
            setStepIdx={(idx) => setStepId(steps[idx].id)}
          />
        ) : (
          <>
            <ResumeCheckForm />
            <JobMatchForm />
            <ProfileForm />
            {formsOrder.map((form) => {
              const Component = formTypeToComponent[form];
              return <Component key={form} />;
            })}
            <ThemeForm />
          </>
        )}
        <br />
      </section>
      <FlexboxSpacer maxWidth={50} className="hidden lg:block" />
    </div>
  );
};
