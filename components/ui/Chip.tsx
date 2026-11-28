import type { ReactNode } from "react";
import type { Hue } from "@/content/wiki";
import { Icon, type IconName } from "./Icon";

interface ChipProps {
  children: ReactNode;
  /** Tint. Hue carries meaning (area, type, status); leave it out for a neutral chip. */
  hue?: Hue;
  /** A status mark before the text: a filled dot, or a hollow ring. */
  mark?: "dot" | "ring";
  /** Outlined, no fill: stack, tags, years. */
  outline?: boolean;
  icon?: IconName;
  className?: string;
}

/** The one chip. Sentence case, never uppercase. */
export function Chip({ children, hue = "grey", mark, outline, icon, className = "" }: ChipProps) {
  const cls = ["chip", outline ? "out" : `h-${hue}`, mark && `mk-${mark}`, className].filter(Boolean).join(" ");
  return (
    <span className={cls}>
      {icon && <Icon name={icon} size={11} />}
      {children}
    </span>
  );
}

/** A wrapping row of chips. Pass `label` when the row is a list worth naming. */
export function Chips({ children, label, className = "" }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <span className={`chips ${className}`.trim()} role={label ? "group" : undefined} aria-label={label}>
      {children}
    </span>
  );
}
