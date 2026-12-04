/** Small inline icons (no external images, so the strict CSP stays as it is) */

/** A sheet of paper with a highlighter stroke: the site's ink-and-highlighter idea */
export const BrandMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <rect x="2" y="2" width="28" height="28" rx="6" fill="#FFE15C" />
    <path d="M10 8h9l4 4v12a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" fill="#1C2541" />
    <path d="M12 15h8M12 18.5h8M12 22h5" stroke="#FFE15C" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const CupIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z" />
    <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
    <path d="M9.5 12.5c-1-1-1-2 0-2.6.7-.4 1.2.3 1.5.8.3-.5.8-1.2 1.5-.8 1 .6 1 1.6 0 2.6L11 14z" fill="currentColor" stroke="none" />
    <path d="M8 3.5c0 1 1 1 1 2M12 3.5c0 1 1 1 1 2" />
  </svg>
);

export const GitHubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" className={`fill-current ${className ?? ""}`} aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
);
