import type { ReactNode } from "react";
import { hueClass, type Hue } from "@/lib/kit/looks";
import type { FlowNode } from "@/lib/kit/flagships";
import { Unbroken } from "../Unbroken";
import "../kit.css";

export interface DiagramCaption {
  lead?: string;
  text: string;
}

/** A diagram with an optional caption. `label` names it for screen readers. */
export function DiagramFigure({
  children,
  label,
  hue,
  caption,
  className = "",
}: {
  children: ReactNode;
  label: string;
  hue: Hue;
  /** Optional caption: a bold lead-in and the sentence after it. */
  caption?: DiagramCaption;
  className?: string;
}) {
  return (
    <figure className={`kit-dg ${hueClass(hue)} ${className}`.trim()} aria-label={label}>
      {children}
      {caption && (
        <figcaption>
          {caption.lead && <b>{caption.lead} </b>}
          {caption.text}
        </figcaption>
      )}
    </figure>
  );
}

/** The step number, on the hue. */
export function StepNo({ n }: { n: number }) {
  return (
    <span className="kit-dg-n">
      <span className="sr-only">Step </span>
      {n}
    </span>
  );
}

/** A box. Numbered boxes are raised (they do something); unnumbered ones are outlined (data at rest). */
export function Node({ node }: { node: FlowNode }) {
  const detail =
    node.mono && node.detail.includes(node.mono) ? (
      <>
        <Unbroken>{node.detail.split(node.mono)[0]}</Unbroken>
        <span className="m">{node.mono}</span>
        <Unbroken>{node.detail.split(node.mono).slice(1).join(node.mono)}</Unbroken>
      </>
    ) : (
      <Unbroken>{node.detail}</Unbroken>
    );
  return (
    <div className="kit-dg-node" data-plain={node.n ? undefined : ""}>
      {node.n && <StepNo n={node.n} />}
      <div>
        <b>{node.title}</b>
        <span className="d">{detail}</span>
      </div>
    </div>
  );
}

/** The connector between two stacked boxes, with a verb beside it. */
export function Join({ children }: { children: ReactNode }) {
  return <div className="kit-dg-join">{children}</div>;
}
