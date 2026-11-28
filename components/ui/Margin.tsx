import type { ReactNode } from "react";

interface MarginNoteProps {
  /**
   * "note" for a side note, "src" for sources (mono), "def" for a
   * definition, "spec" for label/value pairs.
   */
  kind?: "note" | "src" | "def" | "spec";
  /** Small heading above the note. */
  label?: string;
  children: ReactNode;
  className?: string;
}

/**
 * A block printed in the margin column. Use it through <Spread>, which
 * places it beside the block it annotates on a wide screen and directly
 * under that block where the margin folds (below 1240px, and on phones).
 */
export function MarginNote({ kind = "note", label, children, className = "" }: MarginNoteProps) {
  return (
    <aside className={`mn mn-${kind} ${className}`.trim()} aria-label={label}>
      {label && <b className="mn-k">{label}</b>}
      {children}
    </aside>
  );
}

/**
 * A stretch of the text column with its margin. `margin` takes one or more
 * <MarginNote>s; the first lines up with the top of the children.
 */
export function Spread({ margin, children, className = "" }: { margin: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`spread ${className}`.trim()}>
      {margin}
      <div className="spread-main">{children}</div>
    </div>
  );
}

/** Lets a figure, table or plate run across the text column and the margin. */
export function Wide({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`wide ${className}`.trim()}>{children}</div>;
}
