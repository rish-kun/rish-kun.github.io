import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/format";

const isExternal = (href: string) => /^https?:\/\//.test(href);
const isPlainAnchor = (href: string) => isExternal(href) || href.startsWith("mailto:") || href.endsWith(".pdf");

type LinkProps = { href: string; children: ReactNode; className?: string };

/** Picks <a> or next/link, and adds rel/target for external URLs. */
export function A({ href, children, className, ...rest }: LinkProps & { "aria-label"?: string }) {
  if (isPlainAnchor(href)) {
    const ext = isExternal(href);
    return (
      <a href={href} className={className} {...(ext ? { target: "_blank", rel: "noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <NextLink href={href} className={className} {...rest}>
      {children}
    </NextLink>
  );
}

/** Inline text link: hairline underline that darkens; ↗ on external URLs. */
export function TextLink({ href, children, className }: LinkProps) {
  return (
    <A href={href} className={cn("link", isExternal(href) && "ext", className)}>
      {children}
    </A>
  );
}

/** Quiet mono link with a nudging arrow: “All 8 projects →”. */
export function ArrowLink({ href, children, className }: LinkProps) {
  return (
    <A href={href} className={cn("arrow-link", className)}>
      {children} <span className="arr" aria-hidden="true">→</span>
    </A>
  );
}

/** “← Research” for the margin of a detail page. */
export function BackLink({ href, children, className }: LinkProps) {
  return (
    <A href={href} className={cn("arrow-link back", className)}>
      <span className="arr" aria-hidden="true">←</span> {children}
    </A>
  );
}

/** A wrapping line of text links (More about me · GitHub ↗ · …). */
export function LinkList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap gap-x-5 gap-y-1.5", className)}>{children}</div>;
}
