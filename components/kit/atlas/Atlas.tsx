import { useId, type ComponentType } from "react";
import { getPlate, type AtlasKey } from "@/lib/kit/atlas";
import { hueClass, lookOfProject } from "@/lib/kit/looks";
import { AtlasControl } from "./AtlasControl";
import { CacheTall, CacheWide, CACHE_SKIP } from "./CachePath";
import { TrackerTall, TrackerWide, TRACKER_SKIP } from "./TrackerPath";
import "../kit.css";
import "./atlas.css";

interface Drawing {
  Wide: ComponentType<{ uid: string }>;
  Tall: ComponentType<{ uid: string }>;
  /** For each change of route, how much of the new route is already lit. See AtlasControl. */
  skip: Partial<Record<`${AtlasKey}${AtlasKey}`, number>>;
}

const DRAWINGS: Record<string, Drawing> = {
  "semantic-cache": { Wide: CacheWide, Tall: CacheTall, skip: CACHE_SKIP },
  "claude-tracker": { Wide: TrackerWide, Tall: TrackerTall, skip: TRACKER_SKIP },
};

/**
 * A plate of the atlas: a flagship's mechanism, drawn in its hue, with a
 * control that picks one of three routes through it.
 *
 * - The drawing is decoration to a screen reader. What it shows is in the
 *   ordered list after it (every step, in words) and in the sentence under
 *   the control, which is tied to its radio button.
 * - The control is three native radio buttons: Tab reaches the group, the
 *   arrow keys move through it, a tap picks one.
 * - Nothing plays by itself. Picking a route inks it in, in under a second,
 *   with CSS transitions only; under prefers-reduced-motion the route is
 *   simply lit. No script draws anything.
 * - Two drawings are rendered, wide and tall; the plate shows the one that
 *   suits its own width (a container query), so lettering stays legible on
 *   a phone and nothing shifts.
 */
export function Atlas({ slug, className = "" }: { slug: string; className?: string }) {
  const uid = `at${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const plate = getPlate(slug);
  const drawing = DRAWINGS[slug];
  if (!plate || !drawing) return null;
  const { Wide, Tall } = drawing;
  return (
    <figure
      className={`atlas ${hueClass(lookOfProject(slug).hue)} ${className}`.trim()}
      aria-label={plate.label}
      data-initial={plate.initial}
    >
      <div className="atlas-stage">
        <Wide uid={uid} />
        <Tall uid={uid} />
      </div>
      <ol className="sr-only" aria-label={`${plate.label}, step by step`}>
        {plate.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <AtlasControl name={uid} legend={plate.legend} routes={plate.routes.map(({ key, name }) => ({ key, name }))} initial={plate.initial} skip={drawing.skip} />
      <div className="atlas-reads">
        {plate.routes.map((r) => (
          <p key={r.key} id={`${uid}-${r.key}`} data-k={r.key}>
            {r.readout}
          </p>
        ))}
      </div>
    </figure>
  );
}
