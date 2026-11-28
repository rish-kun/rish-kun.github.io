import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

interface Props {
  /** Also the section's anchor. */
  id: string;
  title: string;
  more?: { label: string; href: string };
  /** One quiet line under the heading. */
  note?: ReactNode;
}

/**
 * A numbered section heading on an ink rule. The number is printed from
 * the page's address and the heading's position, so sections renumber
 * themselves when one is added or removed.
 */
export function SectionHeader({ id, title, more, note }: Props) {
  return (
    <>
      <div className="sec-h">
        <h2 id={id}>
          {title}
          <a className="anc" href={`#${id}`} aria-label={`Link to ${title}`}>
            #
          </a>
        </h2>
        {more && (
          <SmartLink className="more" href={more.href}>
            {more.label}{" "}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </SmartLink>
        )}
      </div>
      {note && <p className="sec-note">{note}</p>}
    </>
  );
}
