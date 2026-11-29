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
 * control that picks one of three routes (or, for a flow, one of three
 * consecutive stages) through it.
 *
 * - The control comes first, so the plate's choices are in view as soon as
 *   the plate is. It is three native radio buttons: Tab reaches the group,
 *   the arrow keys move through it, a tap picks one. Each radio is described
 *   by its sentence under the drawing.
 * - The drawing is decoration to a screen reader. "Read the flow", after the
 *   sentences, is the whole drawing in words: every station, every
 *   connection and every condition.
 * - Nothing plays by itself. Picking a route inks it in, in under a second,
 *   with CSS transitions only; under prefers-reduced-motion the route is
 *   simply lit. No script draws anything.
 * - Without :has() the control cannot drive the drawing, so it is not shown:
 *   the drawing is a still of the opening route and every sentence is listed
 *   under it with its name (atlas.css).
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
      data-kind={plate.kind}
    >
      <AtlasControl
        name={uid}
        legend={plate.legend}
        kind={plate.kind}
        routes={plate.routes.map(({ key, name }) => ({ key, name }))}
        initial={plate.initial}
        skip={drawing.skip}
      />
      <div className="atlas-stage">
        <Wide uid={uid} />
        <Tall uid={uid} />
      </div>
      <div className="atlas-reads">
        {plate.routes.map((r) => (
          <div key={r.key} data-k={r.key}>
            <b className="atlas-rn">{r.name}</b>
            <p id={`${uid}-${r.key}`}>{r.readout}</p>
          </div>
        ))}
      </div>
      <details className="atlas-flow">
        <summary>Read the flow</summary>
        <ol>
          {plate.flow.map((s) => (
            <li key={s.title}>
              <b>{s.title}</b> {s.text}
            </li>
          ))}
        </ol>
      </details>
    </figure>
  );
}
