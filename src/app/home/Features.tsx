import { Link } from "components/documentation";

const FEATURES = [
  {
    title: "Readable by hiring software",
    text: "Single-column layouts with real, selectable text. Every release is tested by downloading a PDF and reading it back in order.",
  },
  {
    title: "Private",
    text: "There are no accounts and no server. Your resume is saved in your browser and nowhere else.",
  },
  {
    title: "Free",
    text: "No paywall, no watermark and no trial. Download as many times as you like.",
  },
  {
    title: "Open source",
    text: (
      <>
        Based on OpenResume. Read or improve the code on{" "}
        <Link href="https://github.com/kimnarvasa1802/resume-builder">GitHub</Link>.
      </>
    ),
  },
];

export const Features = () => (
  <section className="border-t border-rule py-16 lg:py-20">
    <h2 className="text-3xl font-bold">Why it&apos;s built this way</h2>
    <dl className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map(({ title, text }) => (
        <div key={title} className="border-t-2 border-ink pt-4">
          <dt className="font-display text-lg font-bold">{title}</dt>
          <dd className="mt-2 leading-relaxed text-pencil">{text}</dd>
        </div>
      ))}
    </dl>
  </section>
);
