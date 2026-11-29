import type { ReactNode } from "react";
import type { Hue } from "@/lib/kit/looks";
import { DiagramFigure, Join, Node } from "@/components/kit/diagrams/parts";

/*
 * Diagrams for research entries, built from the kit's diagram parts so they
 * read like the flow diagrams on the project pages: a panel at rest, white
 * numbered boxes for the things that act, hairline connectors, and the
 * entry's hue only on step numbers and outcomes. Plain HTML and CSS; they
 * read in order without styles and need no script.
 */

/**
 * A numbered figure that is a kit diagram. It replaces <Figure> + <Panel>
 * for a diagram, which sits on the page as its own panel instead of on a
 * sheet. Linkable as #figure-1, like any other figure.
 */
export function Diagram({
  n,
  label,
  hue,
  caption,
  children,
}: {
  n: number;
  /** Names the diagram for screen readers. */
  label: string;
  hue: Hue;
  caption: string;
  children: ReactNode;
}) {
  return (
    <div className="rs-fig rs-dg" id={`figure-${n}`}>
      <DiagramFigure label={label} hue={hue} caption={{ lead: `Figure ${n}.`, text: caption }}>
        {children}
      </DiagramFigure>
    </div>
  );
}

export interface LoopStep {
  title: string;
  detail: string;
}

export interface LoopOutcome {
  title: string;
  detail: string;
  /** A kept outcome is filled; a dropped one is dashed. */
  kept: boolean;
}

/** Numbered steps top to bottom. The last one is a decision, and its outcomes branch off it. */
export function Loop({ steps, outcomes }: { steps: LoopStep[]; outcomes: LoopOutcome[] }) {
  return (
    <ol className="rs-loop">
      {steps.map((s, i) => {
        const decides = i === steps.length - 1;
        return (
          <li key={s.title} className={decides ? "decides" : undefined}>
            {i > 0 && <Join>{null}</Join>}
            <Node node={{ n: i + 1, title: s.title, detail: s.detail }} />
            {decides && (
              <ul className="rs-outs" aria-label="Outcomes">
                {outcomes.map((o) => (
                  <li key={o.title} className={o.kept ? "kept" : "dropped"}>
                    <b>{o.title}</b>
                    {o.detail}
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** A panel for a process, or a dashed box in the entry's hue for a sandbox. Nest them to show what contains what. */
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
