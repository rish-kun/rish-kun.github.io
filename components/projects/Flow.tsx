import type { CSSProperties } from "react";
import { cx } from "@/components/ui";

export type FlowStep = {
  title: string;
  /** Mono line under the title. */
  sub: string;
  /** What leaves the path at this step (a cache hit, a refused upload). */
  exit?: { when: string; then: string };
  /** The one step the light sits on. */
  lit?: boolean;
  /** Draw the boundary before this step, with this label. */
  boundary?: string;
};

type Props = {
  /** Which end of the horizon lights the frame. */
  tone: "warm" | "cool";
  /** Mono labels in the frame's top corners. */
  label: string;
  note?: string;
  steps: FlowStep[];
  className?: string;
};

/**
 * A path through a system, drawn in the same frame and with the same nodes as
 * the stills: steps left to right, and under a step whatever leaves the path
 * there. It is an ordered list, so it reads in order without the drawing.
 */
export function Flow({ tone, label, note, steps, className }: Props) {
  return (
    <div className={cx("still pj-flow", className)} style={{ "--key": `var(--${tone})` } as CSSProperties}>
      <p className="pj-flow-top">
        <span className="meta">{label}</span>
        {note ? <span className="meta">{note}</span> : null}
      </p>
      <ol className="pj-path" style={{ "--n": steps.length } as CSSProperties}>
        {steps.map((s, i) => (
          <li key={s.title} className={cx(s.boundary && "has-boundary")}>
            {s.boundary ? <span className="pj-boundary">{s.boundary}</span> : null}
            <div className={cx("pj-node", s.lit && "pj-node--lit")}>
              <span className="pj-node-n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              {s.title}
              <small>{s.sub}</small>
            </div>
            {s.exit ? (
              <p className="pj-exit">
                <b>{s.exit.when}</b>
                {s.exit.then}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
