import type { FlowFigure, FlowNode } from "./figures";

function Box({ node }: { node: FlowNode }) {
  return (
    <div className="fl-b">
      {node.n && (
        <span className="fl-n">
          <span className="sr-only">Step </span>
          {node.n}
        </span>
      )}
      <b>{node.title}</b>
      {node.sub && <small>{node.sub}</small>}
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return (
    <div className={label ? "fl-a fl-a-l" : "fl-a"} aria-hidden="true">
      {label && <em>{label}</em>}
    </div>
  );
}

/**
 * A row of boxes joined by arrows, drawn in HTML and CSS so it follows the
 * theme and stacks top to bottom on a phone. Consecutive nodes that share a
 * zone are framed together under the zone's label.
 */
export function Flow({ figure }: { figure: FlowFigure }) {
  // Group consecutive nodes by zone.
  const groups: { zone?: number; nodes: FlowNode[] }[] = [];
  for (const node of figure.nodes) {
    const last = groups[groups.length - 1];
    if (last && last.zone === node.zone && node.zone !== undefined) last.nodes.push(node);
    else groups.push({ zone: node.zone, nodes: [node] });
  }

  return (
    <div className="flow" role="img" aria-label={figure.alt}>
      {groups.map((g, gi) => {
        const inner = g.nodes.map((node, i) => (
          <div className="fl-step" key={node.title}>
            <Box node={node} />
            {i < g.nodes.length - 1 && <Arrow label={node.edge} />}
          </div>
        ));
        const tail = g.nodes[g.nodes.length - 1];
        return (
          <div className="fl-step fl-group" key={gi}>
            {g.zone !== undefined && figure.zones ? (
              <div className="fl-zone">
                <i>{figure.zones[g.zone]}</i>
                {inner}
              </div>
            ) : (
              inner
            )}
            {gi < groups.length - 1 && <Arrow label={tail.edge} />}
          </div>
        );
      })}
    </div>
  );
}
