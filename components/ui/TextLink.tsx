import type { ReactNode } from "react";
import { Icon } from "@/components/kit/Icon";
import { SmartLink, isExternal } from "./SmartLink";

/** Underlined inline link. External links get a small ↗. */
export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <SmartLink href={href} className={`lnk ${className}`.trim()}>
      {children}
      {isExternal(href) && <Icon name="ext" size={11} className="lnk-ext" />}
    </SmartLink>
  );
}
