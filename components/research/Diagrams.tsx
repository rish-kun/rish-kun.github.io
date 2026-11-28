import type { ReactNode } from "react";

/*
 * Diagrams drawn as plain boxes in HTML and CSS: a row of steps, and nested
 * boundaries. They read in order without CSS and need no script.
 */

export interface FlowStep {
  title: string;
  text: ReactNode;
}

/** Numbered steps left to right (top to bottom on a phone), with what can happen at the end. */
export function Flow({
  steps,
  outcomes,
  label,
}: {
  steps: FlowStep[];
  outcomes?: { title: string; text: ReactNode }[];
  label: string;
}) {
  return (
    <>
      <ol className="rs-flow" aria-label={label}>
        {steps.map((s) => (
          <li key={s.title}>
            <b>{s.title}</b>
            {s.text}
          </li>
        ))}
      </ol>
      {outcomes && (
        <div className="rs-outcomes">
          {outcomes.map((o) => (
            <p key={o.title} style={{ margin: 0 }}>
              <b>{o.title}</b>
              {o.text}
            </p>
          ))}
        </div>
      )}
    </>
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
