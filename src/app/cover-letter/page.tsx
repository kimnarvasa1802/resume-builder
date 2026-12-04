"use client";
import { useState } from "react";
import { Provider } from "react-redux";
import { store } from "lib/redux/store";
import {
  useSaveStateToLocalStorageOnChange,
  useSetInitialStore,
} from "lib/redux/hooks";
import { ProfileForm } from "components/ResumeForm/ProfileForm";
import { CoverLetterForm } from "components/CoverLetter/CoverLetterForm";
import { CoverLetterPreview } from "components/CoverLetter/CoverLetterPreview";
import { TemplateSelections } from "components/ResumeForm/ThemeForm/Selection";
import { InputGroupWrapper } from "components/ResumeForm/Form/InputGroup";
import { BaseForm } from "components/ResumeForm/Form";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import { changeSettings, selectSettings } from "lib/redux/settingsSlice";
import { FlexboxSpacer } from "components/FlexboxSpacer";
import { cx } from "lib/cx";

const LookForm = () => {
  const settings = useAppSelector(selectSettings);
  const dispatch = useAppDispatch();
  return (
    <BaseForm>
      <InputGroupWrapper label="Template (shared with your resume)" />
      <TemplateSelections
        themeColor={settings.themeColor}
        selectedTemplate={settings.template}
        handleSettingsChange={(field, value) => dispatch(changeSettings({ field, value }))}
      />
    </BaseForm>
  );
};

const CoverLetterEditor = () => {
  useSetInitialStore();
  useSaveStateToLocalStorageOnChange();
  const [isHover, setIsHover] = useState(false);

  return (
    <div
      className={cx(
        "flex justify-center scrollbar-thin scrollbar-track-gray-100 md:h-[calc(100vh-var(--top-nav-bar-height))] md:justify-end md:overflow-y-scroll",
        isHover ? "scrollbar-thumb-gray-200" : "scrollbar-thumb-gray-100"
      )}
      onMouseOver={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <section className="flex w-full max-w-2xl flex-col gap-8 p-[var(--resume-padding)]">
        <div>
          <h1 className="text-2xl font-bold">Cover letter</h1>
          <p className="mt-2 text-pencil">
            Your contact details are shared with your resume, so changing them here changes both.
          </p>
        </div>
        <ProfileForm />
        <CoverLetterForm />
        <LookForm />
        <br />
      </section>
      <FlexboxSpacer maxWidth={50} className="hidden md:block" />
    </div>
  );
};

export default function CoverLetterPage() {
  return (
    <Provider store={store}>
      <main className="relative h-full w-full overflow-hidden bg-desk">
        <div className="grid grid-cols-3 md:grid-cols-6">
          <div className="col-span-3">
            <CoverLetterEditor />
          </div>
          <div className="col-span-3">
            <CoverLetterPreview />
          </div>
        </div>
      </main>
    </Provider>
  );
}
