import { configureStore } from "@reduxjs/toolkit";
import resumeReducer, { changeProfile } from "lib/redux/resumeSlice";
import settingsReducer, { changeSettings } from "lib/redux/settingsSlice";
import { createHistory, GROUP_MS } from "lib/redux/history";

const setup = () => {
  const store = configureStore({ reducer: { resume: resumeReducer, settings: settingsReducer } });
  let t = 0;
  const history = createHistory(store, () => t);
  const type = (name: string) => store.dispatch(changeProfile({ field: "name", value: name }));
  const name = () => store.getState().resume.profile.name;
  return { store, history, type, name, wait: () => (t += GROUP_MS + 1), tick: () => (t += 10) };
};

test("a burst of typing is one undo step", () => {
  const { history, type, name, tick } = setup();
  for (const n of ["J", "Ja", "Jan", "Jane"]) {
    type(n);
    tick();
  }
  expect(history.getStatus().canUndo).toBe(true);
  history.undo();
  expect(name()).toBe("");
  expect(history.getStatus()).toEqual({ canUndo: false, canRedo: true });
  history.redo();
  expect(name()).toBe("Jane");
});

test("edits after a pause are separate steps; a new edit clears redo", () => {
  const { history, type, name, wait } = setup();
  type("Jane");
  wait();
  type("Jane Doe");
  history.undo();
  expect(name()).toBe("Jane");
  type("Janet"); // new edit after undo
  expect(history.getStatus().canRedo).toBe(false);
  history.undo();
  expect(name()).toBe("Jane");
});

test("settings changes are undoable too, and reset forgets history", () => {
  const { store, history, wait } = setup();
  store.dispatch(changeSettings({ field: "fontSize", value: "13" }));
  wait();
  history.undo();
  expect(store.getState().settings.fontSize).not.toBe("13");
  history.redo();
  history.reset();
  expect(history.getStatus()).toEqual({ canUndo: false, canRedo: false });
});

test("undo and redo with nothing to do are harmless", () => {
  const { history, name } = setup();
  history.undo();
  history.redo();
  expect(name()).toBe("");
});
