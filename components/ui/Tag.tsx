import type { ReactNode } from "react";

/** Outlined chip for a technology or topic. */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="chip out tag">{children}</span>;
}

export function Tags({ items, label = "Tags" }: { items: string[]; label?: string }) {
  if (!items.length) return null;
  return (
    <ul className="chips tags" aria-label={label}>
      {items.map((t) => (
        <li key={t} className="chip out tag">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Type chip: Study, Paper, Notes, Experiment. For a tinted one use <Chip hue={typeHue[type]}>. */
export function Kind({ children }: { children: ReactNode }) {
  return <span className="chip out kind">{children}</span>;
}

export type BadgeTone = "neutral" | "progress" | "ring" | "ok";

const TONE: Record<BadgeTone, string> = {
  progress: "h-amber mk-dot",
  ring: "h-grey mk-ring",
  ok: "h-green mk-dot",
  neutral: "h-grey mk-dot",
};

/**
 * Status with a mark. progress = in progress (amber dot), ring = working
 * notes or private (hollow), ok = published (green dot). The mark, not
 * only the colour, tells them apart.
 */
export function StatusBadge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={`chip badge ${TONE[tone]}`} data-tone={tone}>
      {children}
    </span>
  );
}
