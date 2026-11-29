import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

interface Props {
  /** Also the section's anchor; put the same id in the page's "On this page" list. */
  id: string;
  title: string;
  more?: { label: string; href: string };
  /** One quiet line under the rule. */
  note?: ReactNode;
  /** No rule under the heading: use above a grid of cards, which bring their own edges. */
  bare?: boolean;
}

/** H2 on a hairline, with an optional "more" link on the right. */
export function SectionHeader({ id, title, more, note, bare }: Props) {
  return (
    <>
      <div className={bare ? "sec-h sec-h-bare" : "sec-h"}>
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
