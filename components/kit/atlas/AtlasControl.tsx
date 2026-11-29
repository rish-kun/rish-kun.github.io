"use client";

import { useRef } from "react";
import type { AtlasKey, AtlasRoute } from "@/lib/kit/atlas";

/**
 * The control under a drawing: three native radio buttons, drawn as one
 * segmented control. Picking one is all it takes: the drawing, the thumb and
 * the sentence under it follow the checked radio in CSS (atlas.css), so the
 * plate works before this script has loaded and without it.
 *
 * The script adds one nicety. Going from one route to another, the parts
 * the two share are already lit, so the new ink should start where they
 * part, not wait its turn from the beginning. `skip` says, for each pair,
 * how many steps of the drawing's clock are already done; it is written to
 * --skip on the figure in the same turn as the change.
 */
export function AtlasControl({
  name,
  legend,
  routes,
  initial,
  skip,
}: {
  /** Shared by the three radios, and the prefix of each sentence's id. */
  name: string;
  legend: string;
  routes: Pick<AtlasRoute, "key" | "name">[];
  initial: AtlasKey;
  skip: Partial<Record<`${AtlasKey}${AtlasKey}`, number>>;
}) {
  const last = useRef<AtlasKey>(initial);
  return (
    <div
      className="atlas-ctl"
      role="radiogroup"
      aria-labelledby={`${name}-q`}
      onChange={(e) => {
        const next = (e.target as HTMLInputElement).value as AtlasKey;
        const figure = e.currentTarget.closest<HTMLElement>(".atlas");
        figure?.style.setProperty("--skip", String(skip[`${last.current}${next}`] ?? 0));
        last.current = next;
      }}
    >
      <span className="atlas-q" id={`${name}-q`}>
        {legend}
      </span>
      <span className="atlas-seg">
        {routes.map((r) => (
          <label key={r.key} className="atlas-opt">
            <input
              className="atlas-in"
              type="radio"
              name={name}
              value={r.key}
              defaultChecked={r.key === initial}
              aria-describedby={`${name}-${r.key}`}
            />
            <span>{r.name}</span>
          </label>
        ))}
      </span>
    </div>
  );
}
