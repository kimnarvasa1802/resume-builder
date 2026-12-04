"use client";
import { createContext, useContext, useState } from "react";
import { EyeIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { cx } from "lib/cx";

type Pane = "edit" | "preview";
const PaneContext = createContext<(pane: Pane) => void>(() => {});
/** Lets a form (e.g. the builder's last step) send a phone user to the preview to download */
export const useShowPane = () => useContext(PaneContext);

/**
 * Form and live preview side by side on lg+ screens. On phones they're two panes with an
 * Edit / Preview switch. Both stay mounted (hidden with CSS), so the PDF and its download
 * link keep up while you type.
 */
export const EditorLayout = ({
  form,
  preview,
}: {
  form: React.ReactNode;
  preview: React.ReactNode;
}) => {
  const [pane, setPane] = useState<Pane>("edit");
  const choose = (next: Pane) => {
    setPane(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <PaneContext.Provider value={choose}>
      <main className="relative w-full bg-desk lg:h-full lg:overflow-hidden">
        <div
          role="group"
          aria-label="Show"
          className="sticky top-[var(--top-nav-bar-height)] z-30 flex h-[var(--mobile-pane-bar-height)] items-center gap-2 border-b border-rule bg-desk/95 px-4 backdrop-blur lg:hidden"
        >
          {(
            [
              ["edit", "Edit", PencilSquareIcon],
              ["preview", "Preview & download", EyeIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={pane === value}
              onClick={() => choose(value)}
              className={cx(
                "flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-sm font-semibold transition-colors",
                pane === value ? "bg-highlight text-onhighlight" : "text-pencil hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-6">
          <div className={cx("min-w-0 lg:col-span-3", pane === "preview" && "hidden lg:block")}>{form}</div>
          <div className={cx("min-w-0 lg:col-span-3", pane === "edit" && "hidden lg:block")}>{preview}</div>
        </div>
      </main>
    </PaneContext.Provider>
  );
};
