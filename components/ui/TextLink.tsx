import type { ReactNode } from "react";
import { Icon } from "@/components/kit/Icon";
import { SmartLink, isExternal } from "./SmartLink";

/**
 * Underlined inline link. External links get a small ↗ that never wraps onto
 * a line of its own: it is paired with the link's last word in a no-wrap
 * span, with a word joiner in front of it for children that aren't text.
 */
export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  if (!isExternal(href)) {
    return (
      <SmartLink href={href} className={`lnk ${className}`.trim()}>
        {children}
      </SmartLink>
    );
  }
  const text = typeof children === "string" ? children : null;
  const cut = text ? text.lastIndexOf(" ") + 1 : 0;
  return (
    <SmartLink href={href} className={`lnk ${className}`.trim()}>
      {text ? text.slice(0, cut) : children}
      <span className="lnk-end">
        {text ? text.slice(cut) : null}
        {"\u2060"}
        <Icon name="ext" size={11} className="lnk-ext" />
      </span>
    </SmartLink>
  );
}
