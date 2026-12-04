import { configureStore } from "@reduxjs/toolkit";
import resumeReducer from "lib/redux/resumeSlice";
import settingsReducer from "lib/redux/settingsSlice";
import coverLetterReducer from "lib/redux/coverLetterSlice";
import { createHistory } from "lib/redux/history";

export const store = configureStore({
  reducer: {
    resume: resumeReducer,
    settings: settingsReducer,
    coverLetter: coverLetterReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export const resumeHistory = createHistory(store);
export type AppDispatch = typeof store.dispatch;
