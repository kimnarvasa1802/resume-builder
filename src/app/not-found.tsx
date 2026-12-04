import Link from "next/link";

export const metadata = { title: "Page not found | Resume Builder" };

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-start px-6 py-24 lg:py-32">
      <p className="font-display text-6xl italic text-pencil">404</p>
      <h1 className="mt-4 text-3xl font-bold">This page isn&apos;t in the file.</h1>
      <p className="mt-4 text-lg leading-relaxed text-pencil">
        The address may be mistyped, or the page was moved. Your resume is safe:
        it&apos;s saved in your browser.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link href="/resume-builder" className="btn-primary">
          Open the builder
        </Link>
        <Link
          href="/"
          className="font-medium underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink"
        >
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
