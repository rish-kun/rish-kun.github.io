import type { ReactNode } from "react";
import { SmartLink, isExternal } from "./SmartLink";

/** Underlined inline link. External links get a small ↗, which sits outside the underline (`.lnk .ext`). */
export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <SmartLink href={href} className={`lnk ${className}`.trim()}>
      {children}
      {isExternal(href) && (
        <span className="ext" aria-hidden="true">
          ↗
        </span>
      )}
    </SmartLink>
  );
}
