import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import { SmartLink } from "./SmartLink";

interface Props {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  /** Adds an arrow that nudges on hover. */
  arrow?: boolean;
  /** Icon before the label. */
  icon?: IconName;
  /** Mono text, for an email address or a command. */
  mono?: boolean;
  className?: string;
}

/** A link styled as a button. Primary is ink; there is no brand colour. */
export function ButtonLink({ href, children, variant = "secondary", arrow, icon, mono, className = "" }: Props) {
  const cls = ["btn", variant === "primary" && "btn-primary", mono && "btn-mono", className].filter(Boolean).join(" ");
  return (
    <SmartLink href={href} className={cls}>
      {icon && <Icon name={icon} size={14} />}
      {children}
      {arrow && <Icon name="arrow" size={14} className="arr" />}
    </SmartLink>
  );
}
