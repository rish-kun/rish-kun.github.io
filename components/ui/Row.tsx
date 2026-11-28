import type { ReactNode } from "react";
import { cx } from "./cx";
import { SmartLink } from "./SmartLink";

/** The hairline list that holds rows. Renders nothing structural beyond the top rule. */
export function Rows({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rows", className)}>{children}</div>;
}

type RowProps = {
  /** Makes the whole row a link. */
  href?: string;
  /** Rail content (columns 1–3): date, type, status. */
  meta?: ReactNode;
  /** Right edge (columns 11–12): an arrow or a short label. Hidden on mobile. */
  end?: ReactNode;
  /** Tighter padding and a smaller title, for experience and education. */
  compact?: boolean;
  className?: string;
  /** Main column: an h3, then paragraphs, tags. */
  children: ReactNode;
};

/**
 * One row of a list: rail, body, end. Used for research entries, roles,
 * education, and (in stage 2) the project ledger.
 */
export function Row({ href, meta, end, compact, className, children }: RowProps) {
  const classes = cx("row grid12 reveal", compact && "row--compact", className);
  const inner = (
    <>
      <div className="row-meta">{meta}</div>
      <div className="row-body">{children}</div>
      {end ? <div className="row-end">{end}</div> : null}
    </>
  );
  if (href) {
    return (
      <SmartLink href={href} className={classes}>
        {inner}
      </SmartLink>
    );
  }
  return <div className={classes}>{inner}</div>;
}

/** One line under the same hairline, for a list with nothing in it yet. */
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
