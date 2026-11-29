import type { CSSProperties } from "react";
import type { Hue } from "@/lib/kit/looks";
// The mesh takes its colours from the kit's palettes (--kit-<hue>-glow).
import "@/components/kit/kit.css";

/** A kit hue, or "accent" for the site's own vermilion. */
export type MeshHue = Hue | "accent";

const glow = (hue: MeshHue) => (hue === "accent" ? "var(--accent)" : `var(--kit-${hue}-glow)`);

/**
 * The atmosphere behind the top of a page: three soft lights that drift
 * slowly (47 s, 61 s and 73 s, so the pattern never visibly repeats) over an
 * even grid of 1px dots, and fade out before the content starts. Each light
 * takes a hue that means something on the page; one or two hues are spread
 * over the three lights.
 *
 * The dots are lit by the lights. `.mesh-dots` is a sheet with a hole at
 * every grid point; behind it run the same three lights again, in step and
 * much stronger, so a dot under a light shows that light's hue and a dot
 * away from one shows only the sheet's faint ink. `<b>` is the pointer's
 * light on the same sheet (components/motion/Pointer.tsx moves it).
 *
 * `rail` says the page has a right rail: the dots then keep clear of it, so
 * none sits between the letters of its small list.
 *
 * Pure CSS (app/globals.css, "Atmosphere"): no canvas, no script of its own,
 * absolutely positioned inside `.main`, so it moves no layout. Always
 * aria-hidden.
 */
export function Mesh({ hues = ["grey"], rail }: { hues?: MeshHue[]; rail?: boolean }) {
  const [a = "grey", b = a, c = hues.length > 1 ? a : b] = hues;
  return (
    <div
      className="mesh"
      aria-hidden="true"
      data-spot-field=""
      data-rail={rail ? "" : undefined}
      style={{ "--m1": glow(a), "--m2": glow(b), "--m3": glow(c) } as CSSProperties}
    >
      <i />
      <i />
      <i />
      <div className="mesh-dots">
        <i />
        <i />
        <i />
        <b />
      </div>
    </div>
  );
}
