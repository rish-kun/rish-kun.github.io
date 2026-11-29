import type { Hue } from "@/lib/kit/looks";
// Not used for colour any more; kept so the order of the site's stylesheets is the base's.
import "@/components/kit/kit.css";

/** A kit hue, or "accent" for the site's own vermilion. */
export type MeshHue = Hue | "accent";

/**
 * The atmosphere behind the top of a page: a sheet of graph paper, lit by
 * the reader. At rest it is plain paper, near-neutral lines and no wash.
 * One soft neutral light follows the pointer; the lines and the few cells
 * near it take the light, and the cell the pointer has just entered fills
 * for a moment. On touch and under prefers-reduced-motion there is no
 * pointer to follow, so one still light sits behind the title instead.
 *
 * The paper is `.mesh-grid`: the light seen only through a mask of grid
 * lines and a few cells, over a whisper of ink. The mask never moves; the
 * light is moved under it by a transform, so a pointer move costs no layout,
 * and a still pointer costs nothing at all.
 * components/motion/Pointer.tsx writes the pointer's place to --mx/--my on
 * this element and marks it `data-lit`, in the frame it already runs for the
 * sidebar and the cards.
 *
 * `hues` is the page's own palette (<Page mesh>). This lighting is the same
 * neutral on every page, so it is accepted and not drawn: colour comes from
 * the work on the page, not from the paper.
 *
 * Pure CSS (app/globals.css, "Atmosphere"): no canvas, absolutely positioned
 * inside `.main`, so it moves no layout. Always aria-hidden.
 */
export function Mesh(_props: { hues?: MeshHue[] }) {
  return (
    <div className="mesh" aria-hidden="true">
      <div className="mesh-grid">
        <i />
      </div>
      <div className="mesh-cell">
        <i />
      </div>
    </div>
  );
}
