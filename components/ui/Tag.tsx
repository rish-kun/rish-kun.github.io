import type { ReactNode } from "react";

/** Mono chip for a technology or topic. */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}

/** `plain` sets the chips in the text face, for words that are not technology. */
export function Tags({ items, label = "Tags", plain }: { items: string[]; label?: string; plain?: boolean }) {
  if (!items.length) return null;
  return (
    <ul className={plain ? "tags tags-plain" : "tags"} aria-label={label}>
      {items.map((t) => (
        <li key={t} className="tag">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Type chip: Study, Paper, Notes, Experiment. */
export function Kind({ children }: { children: ReactNode }) {
  return <span className="kind">{children}</span>;
}

export type BadgeTone = "neutral" | "progress" | "ring" | "ok";

/**
 * Status with a dot. progress = in progress (amber), ring = working notes
 * or private (hollow), ok = shipped or published (green).
 */
export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className="badge" data-tone={tone}>
      {children}
    </span>
  );
}
