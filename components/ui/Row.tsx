import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

/** A list of rows separated by hairlines. No grid, so one or two rows still look deliberate. */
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
  /** Mono text after the title: a command name, a year. */
  aside?: ReactNode;
  /** Sits above the title: type chip, date, status. */
  meta?: ReactNode;
  summary?: ReactNode;
  /** Label for the arrow on the right. Defaults to "Read". */
  go?: string;
  /** Metric strip, tags, anything else. */
  children?: ReactNode;
}

/** The whole row is the link; Facts inside stay hoverable and focusable. */
export function Row({ href, title, aside, meta, summary, go = "Read", children }: RowProps) {
  return (
    <article className="row" role="listitem">
      {meta && <div className="meta-line">{meta}</div>}
      <div className="row-top">
        <h3>
          <SmartLink href={href}>{title}</SmartLink>
        </h3>
        {aside}
        <span className="go" aria-hidden="true">
          {go} <span className="arr">→</span>
        </span>
      </div>
      {summary && <p>{summary}</p>}
      {children}
    </article>
  );
}
