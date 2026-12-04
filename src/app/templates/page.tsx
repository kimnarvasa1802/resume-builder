"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATES } from "components/Resume/ResumePDF/template";
import { THEME_COLORS } from "components/ResumeForm/ThemeForm/constants";
import { TemplatePreview } from "components/TemplatePreview";
import { saveTemplateChoice } from "lib/redux/local-storage";
import { useClientValue } from "lib/use-client-value";
import { LETTER_WIDTH_PX } from "lib/constants";

// Start on a bright color so the differences between templates are easy to see
const GALLERY_START_COLOR = "#0ea5e9";

export default function Templates() {
  const router = useRouter();
  const [color, setColor] = useState(GALLERY_START_COLOR);
  // Thumbnails shrink on very small phones so they never run off the screen
  const scale = useClientValue(() => Math.min(0.4, (window.innerWidth - 50) / LETTER_WIDTH_PX), 0.4);
  // Only a color the user actually picked here replaces the resume's own color
  const [pickedColor, setPickedColor] = useState(false);

  const choose = (id: string) => {
    saveTemplateChoice(id, pickedColor ? color : undefined);
    router.push("/resume-builder");
  };

  return (
    <main className="mx-auto max-w-screen-xl px-6 pb-24 pt-10 lg:px-12 lg:pt-16">
      <h1 className="text-4xl font-bold tracking-tight">Resume templates</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-pencil">
        Every template is single-column with real text, and each one is tested by
        downloading a PDF and reading it back the way hiring software does. Pick a
        color, choose a template, and switch any time while you write.
      </p>

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold text-ink">Preview color</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {THEME_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={`Preview color ${c}`}
              aria-pressed={color === c}
              className={`h-8 w-8 rounded-[3px] ring-1 ring-ink/25 ${
                color === c ? "outline outline-2 outline-offset-2 outline-highlight" : ""
              }`}
              style={{ backgroundColor: c }}
              onClick={() => {
                setColor(c);
                setPickedColor(true);
              }}
            />
          ))}
        </div>
      </fieldset>

      <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((t) => (
          <li key={t.id} className="flex flex-col">
            <button
              type="button"
              onClick={() => choose(t.id)}
              className="paper group block w-fit self-start overflow-hidden text-left transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
              aria-label={`Use the ${t.name} template`}
            >
              <TemplatePreview template={t.id} themeColor={color} scale={scale} />
            </button>
            <h2 className="mt-5 text-xl font-bold">{t.name}</h2>
            <p className="mt-1 flex-1 leading-relaxed text-pencil">{t.description}</p>
            <div className="mt-4">
              <button type="button" className="btn-primary" onClick={() => choose(t.id)}>
                Use {t.name}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
