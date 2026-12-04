"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { cx } from "lib/cx";
import { GITHUB_URL, KOFI_URL } from "lib/constants";
import { BrandMark, CupIcon, GitHubIcon } from "components/icons";

export const NAV_LINKS = [
  ["/resume-builder", "Builder"],
  ["/templates", "Templates"],
  ["/cover-letter", "Cover letter"],
  ["/resume-parser", "Parser"],
] as const;

/** Sticky header, always exactly --top-nav-bar-height tall (the editors' heights depend on it) */
export const TopNavBar = () => {
  const pathName = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  // The menu belongs to the page it was opened on, so it closes itself on navigation
  const isOpen = openOn === pathName;
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <header
      aria-label="Site Header"
      className="sticky top-0 z-40 h-[var(--top-nav-bar-height)] border-b border-rule bg-desk/90 backdrop-blur supports-[backdrop-filter]:bg-desk/75"
    >
      <div className="mx-auto flex h-full max-w-screen-2xl items-center justify-between gap-4 px-4 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-[3px] font-display text-lg font-bold tracking-tight text-ink lg:text-xl"
        >
          <BrandMark className="h-7 w-7 transition-transform duration-200 group-hover:-rotate-6" />
          Resume Builder
        </Link>

        {/* Desktop */}
        <nav aria-label="Site Nav Bar" className="hidden items-center gap-1 text-sm font-medium md:flex">
          {NAV_LINKS.map(([href, text]) => {
            const isCurrent = pathName === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cx(
                  "relative rounded-[3px] px-3 py-2 transition-colors",
                  isCurrent ? "text-ink" : "text-pencil hover:bg-paper hover:text-ink"
                )}
              >
                {text}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[11px] h-[3px] rounded-full bg-highlight"
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <a
            href={GITHUB_URL}
            className="flex h-9 w-9 items-center justify-center rounded-[3px] text-pencil transition-colors hover:bg-paper hover:text-ink"
            aria-label="Source code on GitHub"
            title="Source code on GitHub"
          >
            <GitHubIcon className="h-5 w-5" />
          </a>
          <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className="btn-kofi">
            <CupIcon className="h-4 w-4" />
            Support
            <span className="sr-only"> on Ko-fi (opens in a new tab)</span>
          </a>
        </div>

        {/* Mobile */}
        <button
          ref={buttonRef}
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-[3px] text-ink hover:bg-paper md:hidden"
          aria-expanded={isOpen}
          aria-controls={menuId}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setOpenOn(isOpen ? null : pathName)}
        >
          {isOpen ? <XMarkIcon className="h-6 w-6" aria-hidden="true" /> : <Bars3Icon className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 top-[var(--top-nav-bar-height)] z-40 bg-desk/60 md:hidden"
            aria-hidden="true"
            onClick={() => setOpenOn(null)}
          />
          <nav
            id={menuId}
            aria-label="Mobile menu"
            className="absolute inset-x-0 top-full z-50 border-b border-rule bg-desk px-4 pb-6 pt-2 shadow-2xl md:hidden"
          >
            <ul className="flex flex-col">
              {[["/", "Home"] as const, ...NAV_LINKS].map(([href, text]) => {
                const isCurrent = pathName === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => setOpenOn(null)}
                      className={cx(
                        "flex items-center justify-between border-b border-rule/60 py-3.5 text-lg",
                        isCurrent ? "font-semibold text-ink" : "text-pencil"
                      )}
                    >
                      {text}
                      {isCurrent && <span className="h-2 w-2 rounded-full bg-highlight" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 flex items-center gap-3">
              <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className="btn-kofi flex-1 justify-center py-2.5">
                <CupIcon className="h-4 w-4" />
                Support on Ko-fi
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={GITHUB_URL} className="btn-secondary py-2.5">
                <GitHubIcon className="h-4 w-4" />
                GitHub
              </a>
            </div>
          </nav>
        </>
      )}
    </header>
  );
};
