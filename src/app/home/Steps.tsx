// A real sequence, so the steps are numbered
const STEPS = [
  {
    title: "Pick a template",
    text: "Choose one of five designs and a color. You can switch at any time, and your text stays put.",
  },
  {
    title: "Fill it in, step by step",
    text: "Contact, experience, education, skills: one section at a time, with the PDF updating as you type. Or import a PDF or JSON Resume file.",
  },
  {
    title: "Check and download",
    text: "Fix what the checker finds, match a job post's keywords, then download a PDF with real, selectable text.",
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
