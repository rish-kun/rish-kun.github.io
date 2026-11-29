import type { ReactNode } from "react";
import { hueClass, type Hue } from "@/lib/kit/looks";
import "../kit.css";

export interface CoverProps {
  children: ReactNode;
  hue?: Hue;
  /**
   * What the drawing shows, for screen readers. Leave it out when the cover
   * is decoration beside text that already names the thing (a card).
   */
  label?: string;
  /** A visible caption in the corner, e.g. what the drawing is made from. */
  note?: ReactNode;
  className?: string;
}

/**
 * The band a drawing sits in. Its height comes from CSS (--kit-cover-ratio,
 * or --kit-cover-h when set), so it never shifts layout. Children are
 * positioned inside an inset box (--kit-cover-inset).
 */
export function Cover({ children, hue = "grey", label, note, className = "" }: CoverProps) {
  return (
    <div className={`kit-cover ${hueClass(hue)} ${className}`.trim()}>
      <div className="kit-cover-art" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
        {children}
      </div>
      {note && <p className="kit-cover-note">{note}</p>}
    </div>
  );
}
