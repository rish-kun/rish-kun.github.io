import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

interface Props {
  href: string;
  children: ReactNode;
  /** primary = ink. mark = highlighter yellow, for the one action inside an exhibit. */
  variant?: "primary" | "secondary" | "mark";
  /** Adds a → that nudges on hover. */
  arrow?: boolean;
  /** Mono text, for an email address or a command. */
  mono?: boolean;
  className?: string;
}

/** A link styled as a button. Primary is ink, never the accent. */
export function ButtonLink({ href, children, variant = "secondary", arrow, mono, className = "" }: Props) {
  const cls = ["btn", variant === "primary" && "btn-primary", variant === "mark" && "btn-mark", mono && "btn-mono", className]
    .filter(Boolean)
    .join(" ");
  return (
    <SmartLink href={href} className={cls}>
      {children}
      {arrow && (
        <span className="arr" aria-hidden="true">
          →
        </span>
      )}
    </SmartLink>
  );
}
