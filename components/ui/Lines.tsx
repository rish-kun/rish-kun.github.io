import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

/** A list set like a table of contents: number, title, dotted leader, tail. */
export function Lines({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul className="lines" aria-label={label}>
      {children}
    </ul>
  );
}

interface LineProps {
  /** Section address: "1.2", "A". */
  no?: string;
  title: string;
  href: string;
  /** What a book would print as the page number: a count, a status, a year. */
  tail?: ReactNode;
  /** One quiet line under the title. May hold a <Fact>. */
  sub?: ReactNode;
}

/** One contents line. The title is the link and covers the whole line; a receipt in `sub` stays tappable. */
export function Line({ no, title, href, tail, sub }: LineProps) {
  return (
    <li className="ln">
      <div className="ln-top">
        <span className="ln-n">{no}</span>
        <SmartLink href={href} className="ln-t">
          {title}
        </SmartLink>
        <span className="ln-d" aria-hidden="true" />
        {tail && <span className="ln-v">{tail}</span>}
      </div>
      {sub && <p className="ln-s">{sub}</p>}
    </li>
  );
}
