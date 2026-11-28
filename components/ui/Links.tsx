import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

const isInternal = (href: string) => href.startsWith("/") && !/\.[a-z0-9]+$/i.test(href);

type AnchorProps = {
  href: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-current"?: "page" | undefined;
  download?: boolean;
};

/** Picks next/link for routes and a plain anchor for files, mail and external URLs. */
export function Anchor({ href, children, ...rest }: AnchorProps) {
  if (isInternal(href) || href.startsWith("#") || href.startsWith("/#")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...(external ? { rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}

/** Inline link inside running text. */
export function TextLink({ href, children, className }: AnchorProps) {
  return (
    <Anchor href={href} className={cx("link", className)}>
      {children}
    </Anchor>
  );
}

type ArrowLinkProps = AnchorProps & {
  /** → for routes, ↗ for external, ↓ for downloads. */
  mark?: "→" | "↗" | "↓";
};

/** Quiet standalone link with a mark that nudges on hover, e.g. "Research index →". */
export function ArrowLink({ href, children, mark = "→", className }: ArrowLinkProps) {
  return (
    <Anchor
      href={href}
      className={cx(
        "group/arrow inline-flex items-baseline gap-1.5 text-[14px] leading-6 text-ink-2 transition-colors duration-fast ease-site hover:text-accent",
        className,
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className={cx(
          "inline-block transition-transform duration-move ease-site",
          mark === "→" && "group-hover/arrow:translate-x-[3px]",
          mark === "↗" && "text-[12px] text-ink-3 group-hover/arrow:-translate-y-px group-hover/arrow:translate-x-px group-hover/arrow:text-accent",
          mark === "↓" && "text-[12px] text-ink-3 group-hover/arrow:translate-y-0.5 group-hover/arrow:text-accent",
        )}
      >
        {mark}
      </span>
    </Anchor>
  );
}

type ButtonProps = AnchorProps & { variant?: "primary" | "secondary"; mark?: "→" | "↗" | "↓" };

/** The only button shape on the site: 40px tall, 2px radius. */
export function Button({ href, children, variant = "primary", mark, className, ...rest }: ButtonProps) {
  return (
    <Anchor
      href={href}
      className={cx(
        "group/btn inline-flex h-10 items-center gap-2 rounded border px-4 text-[14px] font-medium leading-5 transition-colors duration-fast ease-site",
        variant === "primary"
          ? "border-ink bg-ink text-bg hover:border-accent hover:bg-accent"
          : "border-rule-2 text-ink hover:border-accent hover:text-accent",
        className,
      )}
      {...rest}
    >
      {children}
      {mark ? (
        <span
          aria-hidden="true"
          className={cx(
            "inline-block transition-transform duration-move ease-site",
            mark === "→" && "group-hover/btn:translate-x-[3px]",
            mark === "↓" && "group-hover/btn:translate-y-0.5",
          )}
        >
          {mark}
        </span>
      ) : null}
    </Anchor>
  );
}
