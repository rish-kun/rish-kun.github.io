import type { ReactNode } from "react";
import { Icon } from "@/components/kit/Icon";
import { SmartLink } from "./SmartLink";

interface Props {
  /** Also the section's anchor; put the same id in the page's "On this page" list. */
  id: string;
  title: string;
  more?: { label: string; href: string };
  /** One quiet line under the rule. */
  note?: ReactNode;
}

/** H2 on a hairline, with an optional "more" link on the right. */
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
            {more.label}
            <span className="arr" aria-hidden="true">
              <Icon name="arrow" size={14} />
            </span>
          </SmartLink>
        )}
      </div>
      {note && <p className="sec-note">{note}</p>}
    </>
  );
}
