import type { CSSProperties } from "react";
import type { Hue } from "@/lib/kit/looks";
// The light takes its colour from the kit's palettes (--kit-<hue>-glow).
import "@/components/kit/kit.css";

/** A kit hue, "accent" for the site's own vermilion, or "ink" for Home's pencil on paper. */
export type MeshHue = Hue | "accent" | "ink";

/**
 * Grey is not a colour here: it is the plain light of app/globals.css (graphite by day, moonlight
 * by night). Ink has no colour either: a darker graphite and a paler moonlight (--light-ink), and
 * it shades its cells in pencil where the plain light fills none.
 */
const glow = (hue: MeshHue) =>
  hue === "accent"
    ? "var(--accent)"
    : hue === "ink"
      ? "var(--light-ink)"
      : hue === "grey"
        ? "var(--light-plain)"
        : `var(--kit-${hue}-glow)`;

/**
 * The atmosphere behind the top of a page: one light, in one hue, over a
 * sheet of graph paper. The light sits in one place on every page, above the
 * top right of the content, and only its colour changes from page to page: a
 * project's or an entry's own hue, the site's vermilion on About, ink on
 * Home, plain where there is nothing to say. Two colours are never on the
 * paper at once.
 *
 * The light is drawn twice. The first <i> is the wash. The second sits inside
 * `.mesh-grid` and is stronger, but is seen only through a mask of grid lines
 * and a few cells, so a line takes the light's hue where the light falls and
 * is a whisper everywhere else. data-light names the hue so the stylesheet
 * can tune the plain light and the ink light on their own.
 *
 * Pure CSS (app/globals.css, "Atmosphere"): no canvas, no script, absolutely
 * positioned inside `.main`, so it moves no layout. Always aria-hidden.
 */
export function Mesh({ hue = "grey" }: { hue?: MeshHue }) {
  return (
    <div className="mesh" aria-hidden="true" data-light={hue} style={{ "--light": glow(hue) } as CSSProperties}>
      <i />
      <div className="mesh-grid">
        <i />
      </div>
    </div>
  );
}
