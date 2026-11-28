import type { ReactNode } from "react";
import { pageInfo } from "@/lib/pages";
import { Icon } from "./Icon";
import { PageLink } from "./PageLink";
import { SmartLink, isExternal } from "./SmartLink";

interface Props {
  href: string;
  children: ReactNode;
  className?: string;
  /** Keep a link to a project or research page as plain underlined text. */
  plain?: boolean;
}

/**
 * Underlined inline link. A link to a project or a research entry becomes a
 * mention with that page's icon, so prose written with TextLink reads like
 * a wiki without being rewritten. External links get a small arrow.
 */
export function TextLink({ href, children, className = "", plain }: Props) {
  const info = !plain && !href.includes("#") ? pageInfo(href) : undefined;
  if (info && info.kind !== "page") {
    return (
      <PageLink href={href} className={className}>
        {children}
      </PageLink>
    );
  }
  return (
    <SmartLink href={href} className={`lnk ${className}`.trim()}>
      {children}
      {isExternal(href) && <Icon name="ext" size={12} className="lnk-ext" />}
    </SmartLink>
  );
}
