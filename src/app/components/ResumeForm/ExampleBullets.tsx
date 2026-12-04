import { useState } from "react";
import { PlusSmallIcon } from "@heroicons/react/24/outline";
import { EXAMPLE_BULLETS, ROLES, guessRole } from "lib/example-bullets";

/** Example bullet points for a job, by role. One click adds a bullet to the job. */
export const ExampleBullets = ({
  jobTitle,
  descriptions,
  onAdd,
}: {
  jobTitle: string;
  descriptions: string[];
  onAdd: (bullet: string) => void;
}) => {
  const [chosenRole, setChosenRole] = useState<string | null>(null);
  const role = chosenRole ?? guessRole(jobTitle); // follow the job title until the user picks
  const added = new Set(descriptions.map((d) => d.trim()));

  return (
    <details className="col-span-full rounded-[3px] border border-dashed border-rule px-3 py-2">
      <summary className="cursor-pointer text-sm font-semibold text-ink">
        Example bullets
        <span className="ml-1.5 font-normal text-pencil">replace the [brackets] with your facts</span>
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <label className="flex flex-wrap items-center gap-2 text-sm text-pencil">
          Role
          <select
            className="rounded-[3px] border border-rule bg-paper px-2 py-1 text-ink focus:border-ink"
            value={role}
            onChange={(e) => setChosenRole(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <ul className="flex flex-col gap-1.5" aria-label={`Example bullets for ${role}`}>
          {EXAMPLE_BULLETS[role].map((bullet) => {
            const isAdded = added.has(bullet);
            return (
              <li key={bullet} className="flex items-start gap-2 text-sm text-ink">
                <button
                  type="button"
                  className="btn-secondary shrink-0 px-2 py-0.5 text-xs disabled:opacity-50"
                  onClick={() => onAdd(bullet)}
                  disabled={isAdded}
                  aria-label={isAdded ? `Added: ${bullet}` : `Add: ${bullet}`}
                >
                  {isAdded ? (
                    "Added"
                  ) : (
                    <>
                      <PlusSmallIcon className="-ml-0.5 h-4 w-4" aria-hidden="true" />
                      Add
                    </>
                  )}
                </button>
                <span className="pt-0.5">{bullet}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
};
