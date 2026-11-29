import type { ReactNode } from "react";
import { hueClass, type Hue } from "@/lib/kit/looks";
import { Icon, type KitIconName } from "./Icon";
import "./kit.css";

interface ChipProps {
  children: ReactNode;
  /** Tint. A hue carries meaning (area, type, status); leave it out for a neutral chip. */
  hue?: Hue;
  /** A status mark before the text: a filled dot or a hollow ring. */
  mark?: "dot" | "ring";
  /** Outlined, no fill: Private, a year. */
  outline?: boolean;
  icon?: KitIconName;
  className?: string;
}

/** The kit's one chip. Sentence case, never uppercase. */
export function Chip({ children, hue, mark, outline, icon, className = "" }: ChipProps) {
  const cls = [
    "kit-chip",
    outline ? "kit-chip-out" : hue ? hueClass(hue) : "kit-chip-neutral",
    mark && `kit-mk-${mark}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={cls}>
      {icon && <Icon name={icon} size={11} />}
      {children}
    </span>
  );
}

/** A wrapping row of chips, as a list so a screen reader counts them. */
export function Chips({ items, label, className = "" }: { items: ReactNode[]; label?: string; className?: string }) {
  const shown = items.filter(Boolean);
  if (!shown.length) return null;
  return (
    <ul className={`kit-chips ${className}`.trim()} aria-label={label}>
      {shown.map((c, i) => (
        <li key={i}>{c}</li>
      ))}
    </ul>
  );
}
