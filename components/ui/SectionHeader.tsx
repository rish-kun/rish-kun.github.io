import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { SmartLink } from "./SmartLink";

interface Props {
  /** Also the section's anchor; put the same id in the page's "On this page" list. */
  id: string;
  title: string;
  /** Row count shown after the title, for a database section. Must be computed. */
  count?: number;
  more?: { label: string; href: string };
  /** One quiet line under the title. */
  note?: ReactNode;
}

/** A serif H2, with an optional count, "more" link and note. */
export function SectionHeader({ id, title, count, more, note }: Props) {
  return (
    <>
      <div className="sec-h">
        <h2 id={id}>
          {title}
          {count !== undefined && (
            <span className="n" aria-label={`${count} in total`}>
              {count}
            </span>
          )}
          <a className="anc" href={`#${id}`} aria-label={`Link to ${title}`}>
            #
          </a>
        </h2>
        {more && (
          <SmartLink className="more" href={more.href}>
            {more.label}
            <Icon name="arrow" size={13} className="arr" />
          </SmartLink>
        )}
      </div>
      {note && <p className="sec-note">{note}</p>}
    </>
  );
}
