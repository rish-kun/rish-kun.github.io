import NextLink from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx";

type AnchorProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };

const isInternal = (href: string) => href.startsWith("/") && !/\.[a-z0-9]+$/i.test(href.split(/[?#]/)[0]);
export const isExternal = (href: string) => /^https?:\/\//.test(href);

/**
 * The base anchor. Internal routes go through next/link; files, mailto and
 * external URLs render a plain <a>. Unstyled — use TextLink, QuietLink,
 * MoreLink or TitleLink for a styled link.
 */
export function A({ href, children, ...rest }: AnchorProps) {
  if (isInternal(href)) {
    return (
      <NextLink href={href} {...rest}>
        {children}
      </NextLink>
    );
  }
  return (
    <a href={href} {...(isExternal(href) ? { rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}

/** Underlined text link for running copy. Adds ↗ to external links unless `bare`. */
export function TextLink({ className, children, bare, ...rest }: AnchorProps & { bare?: boolean }) {
  return (
    <A className={cx("link", className)} {...rest}>
      {children}
      {!bare && isExternal(rest.href) ? <ExternalMark /> : null}
    </A>
  );
}

/** Secondary link: grey until hovered. For footers, bylines and link rows. */
export function QuietLink({ className, children, bare, ...rest }: AnchorProps & { bare?: boolean }) {
  return (
    <A className={cx("link-quiet", className)} {...rest}>
      {children}
      {!bare && isExternal(rest.href) ? <ExternalMark /> : null}
    </A>
  );
}

/** "All projects →" — the arrow nudges on hover. */
export function MoreLink({ className, children, ...rest }: AnchorProps) {
  return (
    <A className={cx("more", className)} {...rest}>
      {children}
      <span className="arrow" aria-hidden="true">
        →
      </span>
    </A>
  );
}

/** Wraps a headline's text; a hairline draws under it on hover. */
export function TitleLink({ className, children, ...rest }: AnchorProps) {
  return (
    <A className={cx("draw", className)} {...rest}>
      {children}
    </A>
  );
}

export function ExternalMark() {
  return (
    <span className="ext-mark" aria-hidden="true">
      ↗
    </span>
  );
}

/** Boxed link, used sparingly (résumé download). */
export function ButtonLink({
  className,
  variant = "outline",
  children,
  ...rest
}: AnchorProps & { variant?: "outline" | "solid"; children: ReactNode }) {
  return (
    <A className={cx("btn", variant === "solid" && "btn-solid", className)} {...rest}>
      {children}
    </A>
  );
}
