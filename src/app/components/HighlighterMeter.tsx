/** A score shown as a highlighter stroke filling an ink outline. */
export const HighlighterMeter = ({ label, value }: { label: string; value: number }) => (
  <div
    className="h-3 overflow-hidden rounded-[2px] border border-ink bg-desk"
    role="meter"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={value}
    aria-valuetext={`${value}%`}
  >
    <div className="h-full bg-highlight transition-[width] duration-300" style={{ width: `${value}%` }} />
  </div>
);
