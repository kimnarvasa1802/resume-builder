"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AUTHOR_URL, GITHUB_URL, KOFI_URL } from "lib/constants";
import { BrandMark, CupIcon, GitHubIcon } from "components/icons";

// These fill the screen with their own scrolling columns; a footer would add a second scroll
const NO_FOOTER = ["/resume-builder", "/cover-letter", "/resume-parser"];

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Tools",
    links: [
      ["/resume-builder", "Resume builder"],
      ["/templates", "Resume templates"],
      ["/cover-letter", "Cover letter builder"],
      ["/resume-parser", "Resume parser (ATS check)"],
      ["/resume-import", "Import a resume"],
    ],
  },
  {
    title: "Learn",
    links: [
      ["/#faq", "Questions and answers"],
      ["https://jsonresume.org", "JSON Resume format"],
      ["https://github.com/xitanggg/open-resume", "Original OpenResume"],
    ],
  },
  {
    title: "Project",
    links: [
      [GITHUB_URL, "Source code"],
      [GITHUB_URL + "/issues", "Report a problem"],
      [AUTHOR_URL, "Made by Kim Gabriel"],
    ],
  },
];

const FooterLink = ({ href, children }: { href: string; children: React.ReactNode }) =>
  href.startsWith("http") ? (
    <a href={href} className="text-pencil transition-colors hover:text-ink">
      {children}
    </a>
  ) : (
    <Link href={href} className="text-pencil transition-colors hover:text-ink">
      {children}
    </Link>
  );

export const Footer = () => {
  const pathName = usePathname();
  if (NO_FOOTER.includes(pathName)) return null;

  return (
    <footer className="border-t border-rule bg-[#0A101D]">
      <div className="mx-auto max-w-screen-xl px-6 py-14 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold text-ink">
              <BrandMark className="h-8 w-8" />
              Resume Builder
            </Link>
            <p className="mt-4 leading-relaxed text-pencil">
              Free and private. No account, no paywall, no watermark. Your resume stays in your browser.
            </p>
            {/* Donation card */}
            <div className="mt-6 rounded-[6px] border border-rule bg-paper p-5">
              <p className="font-semibold text-ink">Keep it free</p>
              <p className="mt-1 text-sm leading-relaxed text-pencil">
                If it helped you land an interview, a coffee keeps it running and ad-free.
              </p>
              <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className="btn-kofi mt-4">
                <CupIcon className="h-4 w-4" />
                Buy me a coffee on Ko-fi
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map(({ title, links }) => (
              <div key={title}>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink">{title}</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {links.map(([href, text]) => (
                    <li key={href + text}>
                      <FooterLink href={href}>{text}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-rule pt-6 text-sm text-pencil sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Kim Gabriel · Free software under{" "}
            <a href="https://www.gnu.org/licenses/agpl-3.0.html" className="underline underline-offset-2 hover:text-ink">
              AGPL-3.0
            </a>
            , based on OpenResume.
          </p>
          <a href={GITHUB_URL} className="flex items-center gap-2 hover:text-ink">
            <GitHubIcon className="h-4 w-4" />
            Star it on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};
