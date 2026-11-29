import type { ReactNode } from "react";

/*
 * Diagrams drawn in HTML and CSS as line drawings: a loop of steps in the
 * kit's pill-and-connector language, and nested boundaries as outlines.
 * They read in order without CSS and need no script.
 */

export interface FlowStep {
  title: string;
  text: ReactNode;
}

export interface FlowOutcome {
  title: string;
  text: ReactNode;
  /** Drawn solid when the change is kept, dashed when it is dropped. */
  kept?: boolean;
}

/**
 * Steps as pills joined by arrows, left to right (top to bottom when the
 * figure is narrow). The last step is the decision, and each outcome hangs
 * off it. The same drawing as the entry's cover, with the words added.
 */
export function Flow({ steps, outcomes, label }: { steps: FlowStep[]; outcomes?: FlowOutcome[]; label: string }) {
  return (
    <div className="rs-loop">
      <ol className="rs-loop-steps" aria-label={label}>
        {steps.map((s, i) => {
          const gate = i === steps.length - 1;
          return (
            <li key={s.title} className={gate ? "gate" : undefined}>
              <span className="rs-loop-h">
                <b className="rs-pill">{s.title}</b>
                {(!gate || outcomes) && <i aria-hidden="true" />}
              </span>
              <span className="rs-loop-t">{s.text}</span>
            </li>
          );
        })}
      </ol>
      {outcomes && (
        <ul className="rs-loop-out" aria-label="Outcomes">
          {outcomes.map((o) => (
            <li key={o.title} className={o.kept ? "kept" : "dropped"}>
              <b className="rs-pill">{o.title}</b>
              <span className="rs-loop-t">{o.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A solid outline for a process, or a dashed one for a sandbox. Nest them to show what contains what. */
export function Box({
  title,
  note,
  sandbox,
  children,
}: {
  title: string;
  note?: ReactNode;
  sandbox?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={sandbox ? "rs-box sandbox" : "rs-box"}>
      <b>{title}</b>
      {note && <small>{note}</small>}
      {children}
    </div>
  );
}
