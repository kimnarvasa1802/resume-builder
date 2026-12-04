import { useEffect } from "react";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";
import {
  store,
  resumeHistory,
  type RootState,
  type AppDispatch,
} from "lib/redux/store";
import {
  loadStateFromLocalStorage,
  saveStateToLocalStorage,
} from "lib/redux/local-storage";
import {
  initialResumeState,
  initialWorkExperience,
  setResume,
} from "lib/redux/resumeSlice";
import {
  initialSettings,
  setSettings,
  type Settings,
} from "lib/redux/settingsSlice";
import {
  initialCoverLetter,
  setCoverLetter,
  type CoverLetter,
} from "lib/redux/coverLetterSlice";
import { deepMerge } from "lib/deep-merge";
import type { Resume } from "lib/redux/types";

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/**
 * Hook to save store to local storage on store change
 */
export const useSaveStateToLocalStorageOnChange = () => {
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      saveStateToLocalStorage(store.getState());
    });
    return unsubscribe;
  }, []);
};

export const useSetInitialStore = () => {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const state = loadStateFromLocalStorage();
    if (!state) return;
    if (state.resume) {
      // We merge the initial state with the stored state to ensure
      // backward compatibility, since new fields might be added to
      // the initial state over time.
      const mergedResumeState = deepMerge(
        initialResumeState,
        state.resume
      ) as Resume;
      // deepMerge replaces arrays, so fill new per-job fields for jobs saved before they existed
      mergedResumeState.workExperiences = mergedResumeState.workExperiences.map(
        (job) => ({ ...initialWorkExperience, ...job })
      );
      dispatch(setResume(mergedResumeState));
    }
    if (state.settings) {
      const mergedSettingsState = deepMerge(
        initialSettings,
        state.settings
      ) as Settings;
      dispatch(setSettings(mergedSettingsState));
    }
    if (state.coverLetter) {
      dispatch(setCoverLetter(deepMerge(initialCoverLetter, state.coverLetter) as CoverLetter));
    }
    resumeHistory.reset(); // undo starts from the saved resume, not a blank page
  }, [dispatch]);
};
