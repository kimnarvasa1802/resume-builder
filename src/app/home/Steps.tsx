// A real sequence, so the steps are numbered
const STEPS = [
  {
    title: "Start fresh or import",
    text: "Import a PDF or a JSON Resume file, or start from a blank page.",
  },
  {
    title: "Edit and preview",
    text: "The PDF updates as you type. Paste a job post to see which keywords you're missing.",
  },
  {
    title: "Download",
    text: "Get a PDF with real, selectable text, ready to upload to any job site.",
  },
];

export const Steps = () => (
  <section className="border-t border-rule py-16 lg:py-20">
    <h2 className="text-3xl font-bold">How it works</h2>
    <ol className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
      {STEPS.map(({ title, text }, idx) => (
        <li key={title} className="flex gap-5">
          <span
            className="font-display text-5xl italic leading-none text-ink/25"
            aria-hidden="true"
          >
            {idx + 1}
          </span>
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-2 leading-relaxed text-pencil">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
