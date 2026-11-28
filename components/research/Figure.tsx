import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/** Measure + gap + aside: for figures and tables that need the full width. */
export const WIDE = "lg:w-[calc(100%_+_var(--gap)_+_var(--aside))]";

/** The mono “Figure 1” / “Table 1” label and its caption, capped at the measure. */
export function Caption({ id, label, children }: { id?: string; label: string; children: ReactNode }) {
  return (
    <figcaption id={id} className="mt-3 flex max-w-measure gap-3 text-small text-ink-3">
      <span className="shrink-0 whitespace-nowrap font-mono text-mono">{label}</span>
      <span className="text-pretty">{children}</span>
    </figcaption>
  );
}

/**
 * A numbered figure with a caption.
 *
 *   <Figure n={1} caption="What the bars show." wide>…</Figure>
 *
 * `wide` runs it across the measure and the aside (do not put a sidenote on the
 * paragraph directly before or after a wide figure: they share that space).
 */
export function Figure({
  n,
  caption,
  wide,
  children,
}: {
  n: number;
  caption: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <figure id={`figure-${n}`} className={cn("my-8 scroll-mt-8", wide && WIDE)}>
      {children}
      <Caption label={`Figure ${n}`}>{caption}</Caption>
    </figure>
  );
}
