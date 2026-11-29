import type { ReactNode } from "react";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { SmartLink } from "./SmartLink";

interface Props {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  /** Adds a → that nudges on hover. */
  arrow?: boolean;
  /** A glyph before the label. */
  icon?: KitIconName;
  /** Mono text, for an email address or a command. */
  mono?: boolean;
  className?: string;
}

/** A link styled as a button. Primary is ink, never the accent. */
export function ButtonLink({ href, children, variant = "secondary", arrow, icon, mono, className = "" }: Props) {
  const cls = ["btn", variant === "primary" && "btn-primary", mono && "btn-mono", className].filter(Boolean).join(" ");
  return (
    <SmartLink href={href} className={cls}>
      {icon && <Icon name={icon} size={15} />}
      {children}
      {arrow && (
        <span className="arr" aria-hidden="true">
          <Icon name="arrow" size={14} />
        </span>
      )}
    </SmartLink>
  );
}
