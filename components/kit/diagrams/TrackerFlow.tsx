import { Fragment, type ReactNode } from "react";
import { lookOfProject, type Hue } from "@/lib/kit/looks";
import { trackerFlow as F, type FlowNode } from "@/lib/kit/flagships";
import { Icon } from "../Icon";
import { DiagramFigure, type DiagramCaption, Join, Node, StepNo } from "./parts";

function Lane({ title, nodes, joins, children }: { title: string; nodes: FlowNode[]; joins: string[]; children?: ReactNode }) {
  return (
    <div className="kit-ct-lane">
      <p className="kit-ct-lane-h">{title}</p>
      {nodes.map((node, i) => (
        <Fragment key={node.title}>
          {i > 0 && <Join>{joins[i - 1]}</Join>}
          <Node node={node} />
        </Fragment>
      ))}
      {children}
    </div>
  );
}

/**
 * claude-tracker's data flow: what happens on each developer's machine,
 * what crosses the wire, and what is deployed once. Ported from the wiki's
 * project page. Two lanes side by side; they stack under 640px of width.
 */
export function TrackerFlow({ hue, caption, className }: { hue?: Hue; caption?: DiagramCaption; className?: string }) {
  return (
    <DiagramFigure
      label={F.label}
      hue={hue ?? lookOfProject("claude-tracker").hue}
      caption={caption}
      className={className}
    >
      <div className="kit-ct">
        <Lane title={F.local.title} nodes={F.local.nodes} joins={F.local.joins}>
          <div className="kit-ct-keep">
            <Icon name="lock" size={14} />
            <span>
              <b>{F.local.keep.title}</b>
              {F.local.keep.detail}
            </span>
          </div>
        </Lane>

        <div className="kit-ct-wire">
          <span className="kit-ct-wire-l">
            <StepNo n={F.wire.n} />
            {F.wire.title}
          </span>
          <span className="kit-ct-wire-line" aria-hidden="true" />
          <ul>
            {F.wire.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        {/* The API stores usage in Postgres (a branch off it) and serves it to the dashboard (the line carries on past the branch). */}
        <div className="kit-ct-lane">
          <p className="kit-ct-lane-h">{F.server.title}</p>
          <Node node={F.server.nodes[0]} />
          <div className="kit-ct-branch">
            <span className="kit-ct-branch-v">{F.server.joins[0]}</span>
            <Node node={F.server.nodes[1]} />
          </div>
          <Join>{F.server.joins[1]}</Join>
          <Node node={F.server.nodes[2]} />
        </div>
      </div>
    </DiagramFigure>
  );
}
