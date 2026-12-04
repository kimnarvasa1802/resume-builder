"use client";
import { Provider } from "react-redux";
import { store } from "lib/redux/store";
import { ResumeForm } from "components/ResumeForm";
import { Resume } from "components/Resume";
import { EditorLayout } from "components/EditorLayout";

export default function Create() {
  return (
    <Provider store={store}>
      <EditorLayout form={<ResumeForm />} preview={<Resume />} />
    </Provider>
  );
}
