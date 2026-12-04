import { useSyncExternalStore } from "react";
import type { RootState } from "lib/redux/store";
import { setResume } from "lib/redux/resumeSlice";
import { setSettings } from "lib/redux/settingsSlice";

/**
 * Undo/redo for the whole resume and its settings.
 * Changes that come within GROUP_MS of each other are one step, so undo removes a burst
 * of typing, not one letter. Snapshots are cheap: Redux state is immutable, so a
 * snapshot is two object references.
 */
type Snapshot = Pick<RootState, "resume" | "settings">;
type Store = {
  getState: () => RootState;
  subscribe: (listener: () => void) => () => void;
  dispatch: (action: ReturnType<typeof setResume> | ReturnType<typeof setSettings>) => unknown;
};

export const GROUP_MS = 1000;
const MAX_STEPS = 100;

export const createHistory = (store: Store, now: () => number = Date.now) => {
  const pick = (s: RootState): Snapshot => ({ resume: s.resume, settings: s.settings });
  let current = pick(store.getState());
  let past: Snapshot[] = [];
  let future: Snapshot[] = [];
  let lastChange = -Infinity;
  let applying = false;
  const listeners = new Set<() => void>();
  let status = { canUndo: false, canRedo: false };
  const notify = () => {
    status = { canUndo: past.length > 0, canRedo: future.length > 0 };
    listeners.forEach((l) => l());
  };

  const unsubscribe = store.subscribe(() => {
    if (applying) return;
    const next = pick(store.getState());
    if (next.resume === current.resume && next.settings === current.settings) return;
    if (now() - lastChange > GROUP_MS) {
      past = [...past, current].slice(-MAX_STEPS);
      future = [];
    }
    lastChange = now();
    current = next;
    notify();
  });

  const apply = (snapshot: Snapshot) => {
    applying = true;
    store.dispatch(setResume(snapshot.resume));
    store.dispatch(setSettings(snapshot.settings));
    applying = false;
    current = pick(store.getState());
    lastChange = -Infinity; // the next edit starts a new step
    notify();
  };

  return {
    undo: () => {
      const previous = past[past.length - 1];
      if (!previous) return;
      past = past.slice(0, -1);
      future = [...future, current];
      apply(previous);
    },
    redo: () => {
      const next = future[future.length - 1];
      if (!next) return;
      future = future.slice(0, -1);
      past = [...past, current];
      apply(next);
    },
    /** Forget all steps, e.g. after loading the saved resume, so undo can't go back to a blank page */
    reset: () => {
      current = pick(store.getState());
      past = [];
      future = [];
      lastChange = -Infinity;
      notify();
    },
    getStatus: () => status,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    destroy: unsubscribe,
  };
};

export type History = ReturnType<typeof createHistory>;

const SERVER_STATUS = { canUndo: false, canRedo: false };
export const useHistoryStatus = (history: History) =>
  useSyncExternalStore(history.subscribe, history.getStatus, () => SERVER_STATUS);
