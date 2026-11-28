import type { ReactNode } from "react";
import { cx } from "./cx";
import { SmartLink } from "./SmartLink";
import { Arrow } from "./Text";

type ButtonProps = {
  href: string;
  variant?: "solid" | "ghost";
  arrow?: "right" | "out" | "down";
  download?: boolean;
  className?: string;
  children: ReactNode;
};

/** A pill link. Solid for the one primary action in a group, ghost for the rest. */
export function Button({ href, variant = "solid", arrow, download, className, children }: ButtonProps) {
  return (
    <SmartLink
      href={href}
      className={cx("btn", variant === "ghost" && "btn--ghost", className)}
      {...(download ? { download: true } : {})}
    >
      {children}
      {arrow ? <Arrow dir={arrow} /> : null}
    </SmartLink>
  );
}

type LinkProps = { href: string; className?: string; children: ReactNode };

/** Inline text link with a hairline underline. */
export function TextLink({ href, className, children }: LinkProps) {
  return (
    <SmartLink href={href} className={cx("link", className)}>
      {children}
    </SmartLink>
  );
}

/** The quiet "All projects →" link that ends a section header or a row. */
export function MoreLink({ href, className, children }: LinkProps) {
  return (
    <SmartLink href={href} className={cx("more", className)}>
      {children} <Arrow />
    </SmartLink>
  );
}
