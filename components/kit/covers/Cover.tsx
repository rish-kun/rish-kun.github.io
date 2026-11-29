import type { ReactNode } from "react";
import { hueClass, type Hue } from "@/lib/kit/looks";
import "../kit.css";
import "../kit-motion.css";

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
  /**
   * When a cover that is not inside a card plays its drawing: "hover" (pointer
   * over it), or "load" (once, when the page arrives; use it for the one cover
   * at the top of a page). Inside a ProjectCard the card's own hover or focus
   * plays it, so leave this out there. Never plays under prefers-reduced-motion.
   */
  play?: "hover" | "load";
  className?: string;
}

/**
 * The band a drawing sits in. Its height comes from CSS (--kit-cover-ratio,
 * or --kit-cover-h when set), so it never shifts layout. Children are
 * positioned inside an inset box (--kit-cover-inset).
 */
export function Cover({ children, hue = "grey", label, note, play, className = "" }: CoverProps) {
  return (
    <div className={`kit-cover ${hueClass(hue)} ${className}`.trim()} data-play={play}>
      <div className="kit-cover-art" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
        {children}
      </div>
      {note && <p className="kit-cover-note">{note}</p>}
    </div>
  );
}
