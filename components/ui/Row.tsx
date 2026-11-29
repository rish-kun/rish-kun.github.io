import type { ReactNode } from "react";
import { Icon } from "@/components/kit/Icon";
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
  /** The entry's or project's own tile (<PageIcon size="md">). It leads the meta line, or the title when there is no meta. */
  icon?: ReactNode;
  /** Metric strip, tags, anything else. */
  children?: ReactNode;
}

/** The whole row is the link; only real controls inside it (Facts, links) sit above that link. */
export function Row({ href, title, aside, meta, summary, go = "Read", icon, children }: RowProps) {
  return (
    <article className="row" role="listitem">
      {meta && (
        <div className="meta-line">
          {icon}
          {meta}
        </div>
      )}
      <div className="row-top">
        <h3>
          {!meta && icon}
          <SmartLink href={href}>{title}</SmartLink>
        </h3>
        {aside && <span className="row-aside">{aside}</span>}
        <span className="go" aria-hidden="true">
          <span className="go-l">{go}</span>
          <Icon name="arrow" size={14} />
        </span>
      </div>
      {summary && <p>{summary}</p>}
      {children}
    </article>
  );
}
