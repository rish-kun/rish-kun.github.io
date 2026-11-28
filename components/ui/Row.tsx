import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

/** A list view: entries one under another. One or two entries still look deliberate. */
export function Rows({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="rows" role="list" aria-label={label}>
      {children}
    </div>
  );
}

interface RowProps {
  href: string;
  title: string;
  /** Sits before the title: the page's icon. */
  icon?: ReactNode;
  /** Quiet text after the title: a command name, a year. */
  aside?: ReactNode;
  /** Sits above the title: type chip, date, status. */
  meta?: ReactNode;
  summary?: ReactNode;
  /** Label for the arrow on the right. Defaults to "Read". */
  go?: string;
  /** Numbers, chips, anything else. */
  children?: ReactNode;
}

/**
 * One entry. The title is the link and its hit area covers the row;
 * receipts and other controls inside sit above it and stay usable, and the
 * text stays selectable.
 */
export function Row({ href, title, icon, aside, meta, summary, go = "Read", children }: RowProps) {
  return (
    <article className="row" role="listitem">
      {meta && <div className="meta-line">{meta}</div>}
      <div className="row-top">
        {icon}
        <h3>
          <SmartLink href={href}>{title}</SmartLink>
        </h3>
        {aside}
        <span className="go" aria-hidden="true">
          {go} →
        </span>
      </div>
      {summary && <p>{summary}</p>}
      {children}
    </article>
  );
}
