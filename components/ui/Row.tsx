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
  /** The row's last line: type chip, date, status. */
  meta?: ReactNode;
  /** The page's icon chip (a kit <PageIcon size="md">). It leads the row; everything else lines up beside it. */
  icon?: ReactNode;
  summary?: ReactNode;
  /** Label for the arrow on the right. Defaults to "Read". */
  go?: string;
  /** Metric strip, tags, anything else. */
  children?: ReactNode;
}

/** The whole row is the link; only real controls inside it (Facts, links) sit above that link. */
export function Row({ href, title, aside, meta, icon, summary, go = "Read", children }: RowProps) {
  return (
    <article className={icon ? "row row-icon" : "row"} role="listitem">
      {icon && <span className="row-ic">{icon}</span>}
      <div className="row-top">
        <h3>
          <SmartLink href={href}>{title}</SmartLink>
        </h3>
        {aside && <span className="row-aside">{aside}</span>}
        <span className="go" aria-hidden="true">
          <span className="go-l">{go} </span>→
        </span>
      </div>
      {summary && <p>{summary}</p>}
      {children}
      {/* After the words, like the chips at the foot of a card: the title leads and lines up with the icon. */}
      {meta && <div className="meta-line">{meta}</div>}
    </article>
  );
}
