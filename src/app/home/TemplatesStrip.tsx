"use client";
import Link from "next/link";
import { TEMPLATES } from "components/Resume/ResumePDF/template";
import { TemplatePreview } from "components/TemplatePreview";

// Different colors per template, so the strip shows the range at a glance
const STRIP_COLORS = ["#1c2541", "#171717", "#0ea5e9", "#15803d", "#ef4444"];

export const TemplatesStrip = () => (
  <section className="border-t border-rule py-16 lg:py-20">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-3xl font-bold">Templates</h2>
        <p className="mt-3 max-w-xl leading-relaxed text-pencil">
          Five designs, any color, and every one passes the same ATS read-back test.
        </p>
      </div>
      <Link href="/templates" className="btn-secondary">
        See all templates
      </Link>
    </div>
    <ul className="mt-10 flex gap-6 overflow-x-auto pb-4">
      {TEMPLATES.map((t, idx) => (
        <li key={t.id} className="shrink-0">
          <Link href="/templates" className="paper block w-fit overflow-hidden" aria-label={`${t.name} template`}>
            <TemplatePreview template={t.id} themeColor={STRIP_COLORS[idx]} scale={0.26} />
          </Link>
          <p className="mt-3 font-display font-bold">{t.name}</p>
        </li>
      ))}
    </ul>
  </section>
);
