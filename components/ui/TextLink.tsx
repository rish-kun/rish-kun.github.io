import type { ReactNode } from "react";
import { SmartLink, isExternal } from "./SmartLink";

/** Underlined inline link. External links get a small ↗. */
export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <SmartLink href={href} className={`lnk ${className}`.trim()}>
      {children}
      {isExternal(href) && (
        <span aria-hidden="true" style={{ fontSize: "0.8em", marginLeft: 2 }}>
          ↗
        </span>
      )}
    </SmartLink>
  );
}
