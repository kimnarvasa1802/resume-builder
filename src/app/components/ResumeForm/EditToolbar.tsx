import { useEffect, useState } from "react";
import { ArrowUturnLeftIcon, ArrowUturnRightIcon, TrashIcon } from "@heroicons/react/24/outline";
import { resumeHistory } from "lib/redux/store";
import { useHistoryStatus } from "lib/redux/history";
import { useAppDispatch } from "lib/redux/hooks";
import { initialResumeState, setResume } from "lib/redux/resumeSlice";
import { initialSettings, setSettings } from "lib/redux/settingsSlice";
import { deepClone } from "lib/deep-clone";

// Leave Ctrl+Z to the browser while the user is typing in a field
const isTextField = (el: Element | null) =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el instanceof HTMLSelectElement ||
  (el instanceof HTMLElement && el.isContentEditable);

/** Undo, redo and start over for the whole resume. */
export const EditToolbar = () => {
  const { canUndo, canRedo } = useHistoryStatus(resumeHistory);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || isTextField(document.activeElement)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) resumeHistory.undo();
      else if ((key === "z" && e.shiftKey) || key === "y") resumeHistory.redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const startOver = () => {
    dispatch(setResume(deepClone(initialResumeState)));
    dispatch(setSettings(deepClone(initialSettings)));
    setConfirmingClear(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Edit history">
      <button
        type="button"
        className="btn-secondary disabled:opacity-40"
        onClick={resumeHistory.undo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z outside a text field)"
      >
        <ArrowUturnLeftIcon className="h-4 w-4" aria-hidden="true" />
        Undo
      </button>
      <button
        type="button"
        className="btn-secondary disabled:opacity-40"
        onClick={resumeHistory.redo}
        disabled={!canRedo}
        title="Redo (Ctrl+Shift+Z outside a text field)"
      >
        <ArrowUturnRightIcon className="h-4 w-4" aria-hidden="true" />
        Redo
      </button>
      <div className="ml-auto flex items-center gap-2" aria-live="polite">
        {confirmingClear ? (
          <>
            <span className="text-sm text-ink">Clear the whole resume? You can undo it.</span>
            <button type="button" className="btn-secondary border-redpen text-redpen" onClick={startOver}>
              Yes, clear it
            </button>
            <button type="button" className="btn-secondary" onClick={() => setConfirmingClear(false)}>
              Cancel
            </button>
          </>
        ) : (
          <button type="button" className="btn-secondary" onClick={() => setConfirmingClear(true)}>
            <TrashIcon className="h-4 w-4" aria-hidden="true" />
            Start over
          </button>
        )}
      </div>
    </div>
  );
};
