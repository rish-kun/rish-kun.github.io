import type { ReactNode } from "react";
import { TitleLink } from "./Link";
import { cx } from "./cx";

/** A list whose children are divided by hairlines. */
export function Rows({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <ul className={cx("rows", className)} aria-label={label}>
      {children}
    </ul>
  );
}

/**
 * A three-part row: date · serif title + abstract · meta on the right.
 * Used for research entries; works for any dated, titled item.
 */
export function EntryRow({
  when,
  title,
  href,
  abstract,
  side,
  children,
}: {
  when: ReactNode;
  title: string;
  href?: string;
  abstract?: ReactNode;
  side?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="entry">
      <span className="entry-when mono">{when}</span>
      <div>
        <h3 className="entry-title">{href ? <TitleLink href={href}>{title}</TitleLink> : title}</h3>
        {abstract ? <p className="entry-abstract">{abstract}</p> : null}
        {children}
      </div>
      {side ? <div className="entry-side">{side}</div> : null}
    </li>
  );
}

/** A two-part row: dates · sans title, organisation and text. For experience and education. */
export function RoleRow({
  when,
  title,
  org,
  text,
  children,
}: {
  when: ReactNode;
  title: string;
  org?: string;
  text?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="role">
      <span className="role-when mono">{when}</span>
      <div>
        <h3 className="role-title">
          {title}
          {org ? <span> · {org}</span> : null}
        </h3>
        {text ? <p className="role-text">{text}</p> : null}
        {children}
      </div>
    </li>
  );
}
