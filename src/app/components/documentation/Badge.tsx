export const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex rounded-[3px] bg-highlight/15 px-2 pb-0.5 align-text-bottom text-xs font-semibold text-highlight ring-1 ring-inset ring-highlight/30">
    {children}
  </span>
);
