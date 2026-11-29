import { IntentLink } from "@/components/ui/IntentLink";
import { Icon } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import { buildWorkMap, type MapEdge, type MapLane, type MapNode } from "@/lib/blueprint/map";
import { MapActive } from "./MapActive";
import { MiniMap } from "./MiniMap";
import "./blueprint.css";

/*
 * Geometry, in CSS pixels. The drawing is one fixed size and is never
 * scaled, so its type stays the size it was set in; under MAP.w of room the
 * figure swaps to <MiniMap> (see blueprint.css, .bp-map).
 *
 *   Projects lane (left) ── gutter with the wires ── Research lane
 *                                                    Roles lane
 *
 * The space above the Research lane is the readout: the node under the
 * pointer or the keyboard focus (or the one a finger tapped), in words,
 * with the box's marks (building now, private) spelled out. At rest it is
 * empty.
 */
const NODE = 28;
const PITCH = 34;
const PAD = 8;
const HEAD = 22;
const RADIUS = 6;

export const MAP = { w: 548, left: 250, gutter: 56, right: 242 } as const;

const laneHeight = (rows: number) => PAD + HEAD + rows * PITCH - (PITCH - NODE) + PAD;
const rowCentre = (top: number, row: number) => top + PAD + HEAD + row * PITCH + NODE / 2;

interface Placed {
  lane: MapLane;
  x: number;
  y: number;
  w: number;
  h: number;
}

function layout(lanes: MapLane[]) {
  const [projects, research, roles] = lanes;
  const rx = MAP.left + MAP.gutter;
  // Research starts under the readout, its rows off the pitch of the project rows, so a wire never runs level
  // with a row it doesn't belong to.
  const researchTop = 3 * PITCH + 25;
  const rolesTop = researchTop + laneHeight(research.nodes.length) + 14;
  const placed: Placed[] = [
    { lane: projects, x: 0, y: 0, w: MAP.left, h: laneHeight(projects.nodes.length) },
    { lane: research, x: rx, y: researchTop, w: MAP.right, h: laneHeight(research.nodes.length) },
    { lane: roles, x: rx, y: rolesTop, w: MAP.right, h: laneHeight(roles.nodes.length) },
  ];
  const height = Math.max(...placed.map((p) => p.y + p.h));
  const centre = new Map<string, { y: number; side: "left" | "right" }>();
  for (const p of placed) {
    p.lane.nodes.forEach((n, i) => centre.set(n.id, { y: rowCentre(p.y, i), side: p.x === 0 ? "left" : "right" }));
  }
  return { placed, height, centre, readout: { x: rx, y: 0, w: MAP.right, h: researchTop - 10 } };
}

/** An orthogonal wire with rounded corners: out of one node, along a vertical in the gutter, into the other. */
function wire(x1: number, y1: number, x2: number, y2: number, vx: number) {
  if (y1 === y2) return `M${x1},${y1} H${x2}`;
  const dx1 = Math.sign(vx - x1);
  const dx2 = Math.sign(x2 - vx);
  const dy = Math.sign(y2 - y1);
  const r = Math.min(RADIUS, Math.abs(y2 - y1) / 2);
  return [
    `M${x1},${y1}`,
    `H${vx - r * dx1}`,
    `Q${vx},${y1} ${vx},${y1 + r * dy}`,
    `V${y2 - r * dy}`,
    `Q${vx},${y2} ${vx + r * dx2},${y2}`,
    `H${x2}`,
  ].join(" ");
}

function wires(edges: MapEdge[], centre: ReturnType<typeof layout>["centre"]) {
  const xl = MAP.left - PAD;
  const xr = MAP.left + MAP.gutter + PAD;
  // Every wire crosses the gutter once. Sorted so the ones that start highest on the left turn furthest right.
  const drawn = edges
    .map((e) => {
      const a = centre.get(e.from)!;
      const b = centre.get(e.to)!;
      const leftY = a.side === "left" ? a.y : b.y;
      const rightY = a.side === "left" ? b.y : a.y;
      return { e, a, b, leftY, rightY, up: rightY < leftY };
    })
    .sort((p, q) => Number(q.up) - Number(p.up) || p.leftY - q.leftY);
  const step = Math.min(14, MAP.gutter / (drawn.length + 1));
  return drawn.map((d, i) => {
    const vx = xr - 8 - step * (i + 1);
    const fromLeft = d.a.side === "left";
    const x1 = fromLeft ? xl : xr;
    const x2 = fromLeft ? xr - 1 : xl + 1;
    const dir = fromLeft ? 1 : -1;
    return {
      key: `${d.e.from} ${d.e.to}`,
      d: wire(x1, d.a.y, x2, d.b.y, vx),
      head: `M${x2 - 5 * dir},${d.b.y - 3.5} L${x2},${d.b.y} L${x2 - 5 * dir},${d.b.y + 3.5}`,
    };
  });
}

/**
 * One rule per state, with a selector per node. Once <MapActive> has run,
 * the one active box is `data-active` on the drawing; before that (or
 * without script) plain :hover and :focus-visible do the tracing.
 */
function traceCss(nodes: MapNode[]) {
  const on = (id: string) => [
    `.bp-full:not([data-js]):has(.bp-node[data-n="${id}"]:is(:hover,:focus-visible))`,
    `.bp-full[data-active="${id}"]`,
  ];
  const each = (tail: (id: string) => string) =>
    nodes.flatMap((n) => on(n.id).map((sel) => `${sel} ${tail(n.id)}`)).join(",");
  return [
    `${each((id) => `.bp-node[data-t~="${id}"]`)}{color:var(--text);--bp-ring:var(--accent);--bp-tile:1}`,
    `${each((id) => `.bp-node[data-n="${id}"]`)}{--bp-fill:var(--accent-soft)}`,
    `${each((id) => `.bp-wire[data-t~="${id}"] .bp-wire-on`)}{stroke-dashoffset:0;transition-duration:420ms}`,
    `${each((id) => `.bp-wire[data-t~="${id}"] .bp-wire-head`)}{stroke:var(--accent)}`,
    `${each((id) => `.bp-read-i[data-for="${id}"]`)}{opacity:1;visibility:visible;transition-delay:0s}`,
  ].join("");
}

/** The mark a box carries, beside the words it stands for in the readout. */
function mark(n: MapNode, m: string, i: number) {
  if (n.private && m === "Private") return <Icon name="lock" size={11} className="bp-read-mark" />;
  const now = n.kind === "role" ? i === 1 : m === "Building now";
  if (n.live && now) return <i className="bp-node-live bp-read-mark" />;
  return null;
}

function Node({ node }: { node: MapNode }) {
  return (
    <IntentLink
      className="bp-node"
      href={node.href}
      data-n={node.id}
      data-t={[node.id, ...node.traces.map((t) => t.id)].join(" ")}
      aria-label={node.title !== node.label ? node.title : undefined}
      aria-describedby={`bp-d-${node.id}`}
    >
      <PageIcon icon={node.icon} hue={node.hue} size="sm" />
      <span className="bp-node-l">{node.label}</span>
      {node.private && <Icon name="lock" size={11} className="bp-node-lock" />}
      {node.live && <span className="bp-node-live" />}
      {/* Shown once a finger has selected the box: the next tap opens it. */}
      <span className="bp-node-go" aria-hidden="true">
        Open
        <Icon name="arrow" size={11} />
      </span>
    </IntentLink>
  );
}

/**
 * The work map: every project, research entry and role as a box, with a
 * wire where the content links two of them. Pointing at a box, or tabbing
 * to it, traces its wires and reads it out in the corner; the box itself is
 * the link to its page. The trace is CSS, so it works before any script
 * loads and stands still when motion is reduced. The one script,
 * <MapActive>, keeps a single box active across pointer, keyboard and touch,
 * holds the readout while the pointer is on it, lets Escape clear it, and
 * gives a finger the same first look before the link opens.
 */
export function WorkMap() {
  const map = buildWorkMap();
  const { placed, height, centre, readout } = layout(map.lanes);
  const counts = map.lanes.map((l) => `${l.nodes.length} ${l.title.toLowerCase()}`);
  const label = `Map of my work: ${counts.slice(0, -1).join(", ")} and ${counts[counts.length - 1]}, and the links between them`;

  return (
    <figure className="bp-map" aria-label={label}>
      <div className="bp-full" style={{ width: MAP.w, height }}>
        <style dangerouslySetInnerHTML={{ __html: traceCss(map.nodes) }} />
        <svg className="bp-wires" width={MAP.w} height={height} viewBox={`0 0 ${MAP.w} ${height}`} aria-hidden="true">
          <g transform="translate(.5 .5)">
            {wires(map.edges, centre).map((w) => (
              <g key={w.key} className="bp-wire" data-t={w.key}>
                <path className="bp-wire-base" d={w.d} pathLength={1} />
                <path className="bp-wire-on" d={w.d} pathLength={1} />
                <path className="bp-wire-head" d={w.head} />
              </g>
            ))}
            {/* Registration marks just outside the two open corners of the sheet. */}
            <path className="bp-mark" d={`M${MAP.w - 1},-8 h10 M${MAP.w + 4},-13 v10`} />
            <path className="bp-mark" d={`M-10,${height + 7} h10 M-5,${height + 2} v10`} />
          </g>
        </svg>

        {placed.map((p) => (
          <section
            key={p.lane.kind}
            className="bp-lane"
            style={{ left: p.x, top: p.y, width: p.w, height: p.h }}
            aria-labelledby={`bp-lane-${p.lane.kind}`}
          >
            <p className="bp-lane-h" id={`bp-lane-${p.lane.kind}`}>
              {p.lane.title}
              <span className="num" aria-label={`${p.lane.nodes.length} in total`}>
                {p.lane.nodes.length}
              </span>
            </p>
            <ul>
              {p.lane.nodes.map((n) => (
                <li key={n.id}>
                  <Node node={n} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div
          className="bp-read"
          style={{ left: readout.x, top: readout.y, width: readout.w, height: readout.h }}
          aria-hidden="true"
        >
          {map.nodes.map((n) => (
            <div key={n.id} className="bp-read-i" data-for={n.id}>
              <b>{n.title}</b>
              <span className="bp-read-m">
                {n.meta.map((m, i) => (
                  <span key={m}>
                    {mark(n, m, i)}
                    {m}
                  </span>
                ))}
              </span>
              <span className="bp-read-s">{n.line}</span>
              {n.traces.map((t) => (
                <span key={t.id} className="bp-read-t">
                  <Icon name="arrow" size={11} />
                  {t.verb} {t.short}
                </span>
              ))}
            </div>
          ))}
        </div>

        {map.nodes.map((n) => (
          <p key={n.id} id={`bp-d-${n.id}`} hidden>
            {n.meta.join(", ")}. {n.line} {n.traces.map((t) => `${t.verb} ${t.label}.`).join(" ")}
          </p>
        ))}
        <MapActive />
      </div>

      <MiniMap lanes={map.lanes} />
    </figure>
  );
}
