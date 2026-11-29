import type { CSSProperties } from "react";
import type { Hue } from "@/lib/kit/looks";
// The mesh takes its colours from the kit's palettes (--kit-<hue>-glow).
import "@/components/kit/kit.css";

/** A kit hue, or "accent" for the site's own vermilion. */
export type MeshHue = Hue | "accent";

const glow = (hue: MeshHue) => (hue === "accent" ? "var(--accent)" : `var(--kit-${hue}-glow)`);

/** How many blocks may clear the field: six lines of a page's header, the column under it, the rail, and what stands beside the header. */
const CLEARS = 9;

/**
 * The atmosphere behind the top of a page: three soft lights that drift
 * slowly (47 s, 61 s and 73 s, so the pattern never visibly repeats) and
 * fade out before the content starts. Each light takes a hue that means
 * something on the page; one or two hues are spread over the three lights.
 *
 * Under the lights lies a staggered field of small "+" registration marks.
 * The marks are a mask cut into a second, stronger copy of the same three
 * lights, so each mark is exactly the colour of the light passing over it and
 * a whisper of ink where no light reaches. The field holds still; the light
 * moves through it.
 *
 * Type has right of way. Between the marks and the light lie blank patches
 * (`<s>`), each tied by CSS anchor positioning to one block of text and
 * snapped to the field's cells, so a mark is drawn only in a cell no text
 * touches. A browser without anchor positioning, and Firefox (not yet run),
 * draws the marks only where the layout itself has no text (the band above
 * the title and the gutter).
 *
 * Three layers, bottom to top: marks, patches, light. Pure CSS
 * (app/globals.css, "Atmosphere"): no canvas, no script. The wrapper has no
 * height and every layer is absolutely positioned in `.main`, so it moves no
 * layout. Always aria-hidden.
 */
export function Mesh({ hues = ["grey"] }: { hues?: MeshHue[] }) {
  const [a = "grey", b = a, c = hues.length > 1 ? a : b] = hues;
  return (
    <div
      className="mesh"
      aria-hidden="true"
      style={{ "--m1": glow(a), "--m2": glow(b), "--m3": glow(c) } as CSSProperties}
    >
      <b className="mesh-marks">
        <i />
        <i />
        <i />
      </b>
      {Array.from({ length: CLEARS }, (_, n) => (
        <s key={n} />
      ))}
      <b className="mesh-field">
        <i />
        <i />
        <i />
      </b>
    </div>
  );
}
