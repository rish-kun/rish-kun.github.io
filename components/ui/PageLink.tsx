import type { ReactNode } from "react";
import { pageInfo } from "@/lib/pages";
import { PageIcon } from "./PageIcon";
import { SmartLink } from "./SmartLink";

/**
 * A mention: a link to another page of the wiki, with that page's icon.
 * With no children it shows the page's own title. The icon and the first
 * word never wrap apart. Server components only (it reads the page
 * registry); a client component should take the icon and title as props.
 */
export function PageLink({ href, children, className = "" }: { href: string; children?: ReactNode; className?: string }) {
  const info = pageInfo(href);
  const label = children ?? info?.short ?? href;
  const icon = info && <PageIcon icon={info.icon} hue={info.hue} size="sm" />;

  let head: ReactNode = label;
  let rest: string | null = null;
  if (typeof label === "string") {
    const space = label.indexOf(" ");
    if (space > 0) {
      head = label.slice(0, space);
      rest = label.slice(space);
    }
  }

  return (
    <SmartLink href={href} className={`pg ${className}`.trim()}>
      <span className="pg-h">
        {icon}
        <span className="pg-t">{head}</span>
      </span>
      {rest && <span className="pg-t">{rest}</span>}
    </SmartLink>
  );
}
