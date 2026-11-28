import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Rows highlight on hover. */
  hover?: boolean;
  /** On phones, stack each row (cell 1 = heading, the rest below) instead of scrolling. Use it for short lookups. */
  stack?: boolean;
  /** No space above the header row, for a table directly under a SectionHeader. */
  flush?: boolean;
  /** Vertical rules between columns, as in a database table view. */
  ruled?: boolean;
  /** Names the table for screen readers. */
  label: string;
}

/**
 * Wraps a plain <table>. Use `className="r"` on numeric cells and
 * `scope="row"` on row headers. A table that doesn't stack scrolls
 * sideways: it is focusable so the keyboard can pan it, and its edges
 * shade while more columns are off screen.
 */
export function Table({ children, hover, stack, flush, ruled, label }: Props) {
  const cls = ["tbl", hover && "tbl-hover", stack && "tbl-stack", flush && "tbl-flush", ruled && "tbl-ruled"]
    .filter(Boolean)
    .join(" ");
  const scroll = stack ? {} : { role: "region", "aria-label": label, tabIndex: 0 };
  return (
    <div className={cls} {...scroll}>
      <table aria-label={label}>{children}</table>
    </div>
  );
}
