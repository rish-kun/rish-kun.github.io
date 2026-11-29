import type { ReactNode } from "react";

/*
 * Diagrams in the site's diagram language, drawn as plain boxes in HTML
 * and CSS: raised boxes do something, dashed ones are a boundary, wires are
 * --line-ui, and the one emphasised box takes the entry's hue. They read in
 * order without CSS and need no script.
 */

export interface FlowStep {
  title: string;
  text: ReactNode;
}

export interface FlowOutcome {
  title: string;
  text: ReactNode;
  /** Drawn solid when the change is kept, dashed when it is dropped. */
  kept: boolean;
}

/**
 * Numbered steps left to right (top to bottom when the sheet is narrow).
 * With `outcomes`, the last step is the decision and the outcomes fork
 * from it.
 */
export function Flow({ steps, outcomes, label }: { steps: FlowStep[]; outcomes?: FlowOutcome[]; label: string }) {
  return (
    <div className="rs-flow-fig">
      <ol className="rs-flow" aria-label={label}>
        {steps.map((s, i) => (
          <li key={s.title} className={outcomes && i === steps.length - 1 ? "gate" : undefined}>
            <span className="rs-step-n" aria-hidden="true">
              {i + 1}
            </span>
            <b>{s.title}</b>
            <span className="d">{s.text}</span>
          </li>
        ))}
      </ol>
      {outcomes && (
        <ul className="rs-outcomes" aria-label={`What ${steps[steps.length - 1].title.toLowerCase()} decides`}>
          {outcomes.map((o) => (
            <li key={o.title} className={o.kept ? "kept" : "dropped"}>
              <b>{o.title}</b>
              {o.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A solid box for a process, or a dashed one for a sandbox. Nest them to show what contains what. */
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
