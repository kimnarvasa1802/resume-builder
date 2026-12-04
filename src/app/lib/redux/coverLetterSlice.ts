import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "lib/redux/store";

/**
 * A cover letter. Kept apart from the Resume type on purpose: Resume feeds JSON Resume
 * export, the checker, plain-text export and the parser, and a letter belongs to none of them.
 * Contact details and the look (template, color, font) come from the resume.
 */
export interface CoverLetter {
  date: string;
  recipient: string;
  company: string;
  jobTitle: string;
  /** Paragraphs separated by blank lines */
  body: string;
  closing: string;
}

export const initialCoverLetter: CoverLetter = {
  date: "",
  recipient: "",
  company: "",
  jobTitle: "",
  body: "",
  closing: "Sincerely,",
};

export const coverLetterSlice = createSlice({
  name: "coverLetter",
  initialState: initialCoverLetter,
  reducers: {
    changeCoverLetter: (
      draft,
      action: PayloadAction<{ field: keyof CoverLetter; value: string }>
    ) => {
      draft[action.payload.field] = action.payload.value;
    },
    setCoverLetter: (_draft, action: PayloadAction<CoverLetter>) => action.payload,
  },
});

export const { changeCoverLetter, setCoverLetter } = coverLetterSlice.actions;
export const selectCoverLetter = (state: RootState) => state.coverLetter;
export default coverLetterSlice.reducer;

/** Blank lines split paragraphs; single line breaks stay inside a paragraph */
export const toParagraphs = (body: string) =>
  body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** A starting draft with [brackets] where the writer's own facts go */
export const starterLetter = (jobTitle: string, company: string) => {
  const role = jobTitle.trim() || "[job title]";
  const at = company.trim() || "[company]";
  return `I'm writing to apply for the ${role} position at ${at}. [One sentence on why this company or team in particular.]

In my current role at [company], I [a result with a number, e.g. "cut page load time by 40%"]. Before that, I [a second result that matches the job post]. These are the kinds of problems your posting describes, and I'd like to solve them for ${at}.

[One short paragraph on a skill or experience from the job post that you haven't covered yet.]

Thank you for your time. I'd welcome the chance to talk about how I can help ${at}.`;
};
