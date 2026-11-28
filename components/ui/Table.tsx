import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Rows highlight on hover. */
  hover?: boolean;
  /** On phones, stack each row (cell 1 = heading, cell 3 = top right, cell 2 = below) instead of scrolling. */
  stack?: boolean;
  /** No space above the header row, for a table directly under a SectionHeader. */
  flush?: boolean;
  /** Names the table for screen readers. */
  label: string;
}

/** Wraps a plain <table>. Use `className="r"` on numeric cells and `scope="row"` on row headers. */
export function Table({ children, hover, stack, flush, label }: Props) {
  const cls = ["tbl", hover && "tbl-hover", stack && "tbl-stack", flush && "tbl-flush"].filter(Boolean).join(" ");
  // Scrolling tables are focusable so keyboard users can pan them.
  const scroll = stack ? {} : { role: "region", "aria-label": label, tabIndex: 0 };
  return (
    <div className={cls} {...scroll}>
      <table aria-label={label}>{children}</table>
    </div>
  );
}
