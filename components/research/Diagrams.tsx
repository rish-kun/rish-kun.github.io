import type { ReactNode } from "react";
import { StepNo } from "@/components/kit";

/*
 * Diagrams drawn as plain boxes in HTML and CSS, in the kit's diagram
 * language: numbered steps on the entry's hue, hairline boxes, thin
 * connectors. They read in order without CSS and need no script.
 */

export interface FlowStep {
  title: string;
  text: ReactNode;
}

export interface FlowOutcome {
  title: string;
  text: ReactNode;
  /** The outcome that changes nothing: drawn dashed, like the dropped pill on the entry's cover. */
  dropped?: boolean;
}

/**
 * Numbered steps left to right (top to bottom on a phone). The last step is
 * the decision: when `outcomes` are given, a fork runs from it to each one.
 */
export function Flow({ steps, outcomes, label }: { steps: FlowStep[]; outcomes?: FlowOutcome[]; label: string }) {
  return (
    <div className="rs-flow-wrap">
      <ol className="rs-flow" aria-label={label}>
        {steps.map((s, i) => (
          <li key={s.title} className={outcomes && i === steps.length - 1 ? "gate" : undefined}>
            <StepNo n={i + 1} />
            <b>{s.title}</b>
            {s.text}
          </li>
        ))}
      </ol>
      {outcomes && (
        <>
          <div className="rs-fork" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <ul className="rs-outcomes" aria-label={`How ${steps[steps.length - 1].title.toLowerCase()} ends`}>
            {outcomes.map((o) => (
              <li key={o.title} className={o.dropped ? "dropped" : undefined}>
                <b>{o.title}</b>
                {o.text}
              </li>
            ))}
          </ul>
        </>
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
