import type { ReactNode } from "react";

/** One mono label for a technology or topic. */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}

/** A run of mono labels separated by mid-dots, the way a spec line is set. */
export function Tags({ items, label = "Tags" }: { items: string[]; label?: string }) {
  if (!items.length) return null;
  return (
    <ul className="tags" aria-label={label}>
      {items.map((t) => (
        <li key={t} className="tag">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Type label: Study, Paper, Notes, Experiment. */
export function Kind({ children }: { children: ReactNode }) {
  return <span className="kind">{children}</span>;
}

export type BadgeTone = "neutral" | "progress" | "ring" | "ok";

/**
 * Status with a mark. progress = in progress (filled), ring = working notes
 * or private (hollow), ok = shipped or published.
 */
export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className="badge" data-tone={tone}>
      {children}
    </span>
  );
}
