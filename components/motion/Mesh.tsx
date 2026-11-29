import type { CSSProperties } from "react";
import type { Hue } from "@/lib/kit/looks";
// The mesh takes its colours from the kit's palettes (--kit-<hue>-glow).
import "@/components/kit/kit.css";

/** A kit hue, or "accent" for the site's own vermilion. */
export type MeshHue = Hue | "accent";

const glow = (hue: MeshHue) => (hue === "accent" ? "var(--accent)" : `var(--kit-${hue}-glow)`);

/**
 * The atmosphere behind the top of a page: three soft lights that drift
 * slowly (47 s, 61 s and 73 s, so the pattern never visibly repeats) over a
 * sheet of graph paper, and fade out before the content starts. Each light
 * takes a hue that means something on the page; one or two hues are spread
 * over the three lights.
 *
 * The paper is `.mesh-grid`: the same three lights again, stronger, seen only
 * through a mask of grid lines and a few cells. So a line takes the hue of
 * whichever light is over it and is a whisper everywhere else, and the lights
 * move while the lines stay put. The data-m* attributes name each light's hue
 * so the stylesheet can leave the cells under a grey light empty.
 *
 * Pure CSS (app/globals.css, "Atmosphere"): no canvas, no script, absolutely
 * positioned inside `.main`, so it moves no layout. Always aria-hidden.
 */
export function Mesh({ hues = ["grey"] }: { hues?: MeshHue[] }) {
  const [a = "grey", b = a, c = hues.length > 1 ? a : b] = hues;
  return (
    <div
      className="mesh"
      aria-hidden="true"
      data-m1={a}
      data-m2={b}
      data-m3={c}
      style={{ "--m1": glow(a), "--m2": glow(b), "--m3": glow(c) } as CSSProperties}
    >
      <i />
      <i />
      <i />
      <div className="mesh-grid">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
