import type { ReactNode } from "react";
import { hueClass, type Hue } from "@/lib/kit/looks";
import "./blueprint.css";

interface SheetProps {
  children: ReactNode;
  /** Names the drawing for screen readers when the children don't (a decorative cover, a chart). */
  label?: string;
  /** "Fig. 1": set in mono before the caption. */
  no?: string;
  /** One line under the sheet. Say what the drawing shows, not how to read the page. */
  caption?: ReactNode;
  /** Puts a kit palette on the sheet, for parts inside that read --k0…--k3. */
  hue?: Hue;
  /** No grid inside: for a drawing that already fills the sheet edge to edge. */
  plain?: boolean;
  id?: string;
  className?: string;
}

/**
 * The frame a diagram is presented in: drafting-grid paper, a hairline
 * edge and two registration marks. Project pages lead with one; research
 * figures and the About timeline use the same frame, so every drawing on
 * the site reads as a sheet from one set.
 */
export function Sheet({ children, label, no, caption, hue, plain, id, className = "" }: SheetProps) {
  return (
    <figure
      id={id}
      className={`bp-sheet ${hue ? hueClass(hue) : ""} ${className}`.trim()}
      data-plain={plain ? "" : undefined}
      aria-label={label}
    >
      <div className="bp-sheet-body">{children}</div>
      {(no || caption) && (
        <figcaption className="bp-sheet-cap">
          {no && <span className="bp-sheet-no">{no}</span>}
          {caption && <span>{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
