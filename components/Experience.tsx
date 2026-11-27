import { experience } from "@/config";

/** Experience as a compact timeline. `detailed` adds the bullet points. */
export default function Experience({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol className="divide-y divide-rule">
      {experience.map((r) => (
        <li
          key={r.role + r.org}
          className="grid gap-x-6 gap-y-1.5 px-4 py-4 sm:grid-cols-[11.5rem_minmax(0,1fr)] sm:px-5"
        >
          <p className="meta flex items-center gap-2 self-start sm:pt-0.5">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-[1px] border ${
                r.current ? "border-accent bg-accent" : "border-muted"
              }`}
            />
            <span>
              {r.start} to {r.end}
            </span>
          </p>
          <div className="min-w-0">
            <h3 className="font-display text-[0.95rem] font-semibold leading-snug text-ink">
              {r.role}
            </h3>
            <p className="text-sm text-ink">{r.org}</p>
            <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-muted">{r.context}</p>
            {detailed && (
              <ul className="mt-3 max-w-[78ch] space-y-2 text-sm leading-relaxed text-ink">
                {r.bullets.map((b, i) => (
                  <li key={i} className="grid grid-cols-[0.75rem_1fr] gap-2">
                    <span aria-hidden="true" className="mt-[0.6em] h-px w-2.5 bg-muted" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
