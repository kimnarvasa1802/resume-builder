"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cx } from "lib/cx";

const LINKS = [
  ["/resume-builder", "Builder"],
  ["/resume-parser", "Parser"],
] as const;

export const TopNavBar = () => {
  const pathName = usePathname();

  return (
    <header
      aria-label="Site Header"
      className="flex h-[var(--top-nav-bar-height)] items-center border-b border-rule bg-paper px-3 lg:px-12"
    >
      <div className="flex h-10 w-full items-center justify-between">
        <Link
          href="/"
          className="whitespace-nowrap font-display text-lg font-bold tracking-tight text-ink sm:text-xl lg:text-2xl"
        >
          Resume Builder
        </Link>
        <nav
          aria-label="Site Nav Bar"
          className="flex items-center gap-1 text-sm font-medium lg:gap-3"
        >
          {LINKS.map(([href, text]) => {
            const isCurrent = pathName === href;
            return (
              <Link
                key={text}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cx(
                  "rounded-[3px] px-2 py-1.5 lg:px-3",
                  isCurrent ? "text-ink" : "text-pencil hover:text-ink"
                )}
              >
                <span className={cx(isCurrent && "marker")}>{text}</span>
              </Link>
            );
          })}
          <div className="ml-1 mt-1 hidden sm:block">
            <iframe
              src="https://ghbtns.com/github-btn.html?user=kimnarvasa1802&repo=resume-builder&type=star&count=true"
              width="100"
              height="20"
              className="overflow-hidden border-none"
              title="Star Resume Builder on GitHub"
            />
          </div>
        </nav>
      </div>
    </header>
  );
};
