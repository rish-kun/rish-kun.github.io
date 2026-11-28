import { useId, type ReactNode } from "react";

/**
 * A small, strict diagram language for the book plates: boxes, elbow
 * connectors and dashed boundaries, all on one grid and one stroke weight.
 */
export type FNode = { id: string; x: number; y: number; w?: number; h?: number; label: string; sub?: string; tone?: "accent" | "quiet" | "solid" };
export type FEdge = { from: string; to: string; label?: string; dashed?: boolean; accent?: boolean; side?: "h" | "v"; lx?: number; ly?: number };
export type FGroup = { x: number; y: number; w: number; h: number; label: string; accent?: boolean };
export type FlowSpec = { w: number; h: number; nodes: FNode[]; edges: FEdge[]; groups?: FGroup[]; notes?: { x: number; y: number; text: string; anchor?: "start" | "end" | "middle" }[] };

const NW = 150;
const NH = 46;

function box(n: FNode) {
  const w = n.w ?? NW;
  const h = n.h ?? NH;
  return { x: n.x, y: n.y, w, h, cx: n.x + w / 2, cy: n.y + h / 2 };
}

export function Flow({ spec, title }: { spec: FlowSpec; title: string }) {
  const uid = "m" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const byId = Object.fromEntries(spec.nodes.map((n) => [n.id, n]));
  const edges: ReactNode[] = spec.edges.map((e, i) => {
    const a = box(byId[e.from]);
    const b = box(byId[e.to]);
    const horizontal = e.side ? e.side === "h" : Math.abs(b.cx - a.cx) > Math.abs(b.cy - a.cy);
    let d: string;
    let mx: number;
    let my: number;
    if (horizontal) {
      const dir = b.cx > a.cx ? 1 : -1;
      const x1 = dir > 0 ? a.x + a.w : a.x;
      const x2 = dir > 0 ? b.x : b.x + b.w;
      const y1 = a.cy;
      const y2 = b.cy;
      const xm = (x1 + x2) / 2;
      d = Math.abs(y1 - y2) < 1 ? `M${x1} ${y1}H${x2 - dir * 2}` : `M${x1} ${y1}H${xm - dir * 6}q${dir * 6} 0 ${dir * 6} ${Math.sign(y2 - y1) * 6}V${y2 - Math.sign(y2 - y1) * 6}q0 ${Math.sign(y2 - y1) * 6} ${dir * 6} ${Math.sign(y2 - y1) * 6}H${x2 - dir * 2}`;
      mx = xm;
      my = Math.abs(y1 - y2) < 1 ? y1 - 8 : (y1 + y2) / 2;
    } else {
      const dir = b.cy > a.cy ? 1 : -1;
      const y1 = dir > 0 ? a.y + a.h : a.y;
      const y2 = dir > 0 ? b.y : b.y + b.h;
      const x1 = a.cx;
      const x2 = b.cx;
      const ym = (y1 + y2) / 2;
      d = Math.abs(x1 - x2) < 1 ? `M${x1} ${y1}V${y2 - dir * 2}` : `M${x1} ${y1}V${ym - dir * 6}q0 ${dir * 6} ${Math.sign(x2 - x1) * 6} ${dir * 6}H${x2 - Math.sign(x2 - x1) * 6}q${Math.sign(x2 - x1) * 6} 0 ${Math.sign(x2 - x1) * 6} ${dir * 6}V${y2 - dir * 2}`;
      mx = Math.abs(x1 - x2) < 1 ? x1 + 8 : (x1 + x2) / 2;
      my = ym;
    }
    const anchor = horizontal ? "middle" : Math.abs(a.cx - b.cx) < 1 ? "start" : "middle";
    return (
      <g key={i} className={`fl-edge${e.accent ? " is-accent" : ""}`}>
        <path d={d} strokeDasharray={e.dashed ? "3 3" : undefined} markerEnd={`url(#${uid}${e.accent ? "a" : "n"})`} />
        {e.label && (
          <text x={e.lx ?? mx} y={e.ly ?? my} textAnchor={anchor} className="fl-elabel" dy={horizontal ? 0 : 3.5}>
            {e.label}
          </text>
        )}
      </g>
    );
  });
  return (
    <svg className="fl" viewBox={`0 0 ${spec.w} ${spec.h}`} role="img" aria-label={title}>
      <defs>
        <marker id={`${uid}n`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.2 6.8 4 1 6.8" className="fl-head" />
        </marker>
        <marker id={`${uid}a`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.2 6.8 4 1 6.8" className="fl-head is-accent" />
        </marker>
      </defs>
      {spec.groups?.map((g, i) => (
        <g key={i} className={`fl-group${g.accent ? " is-accent" : ""}`}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="6" />
          <text x={g.x + 12} y={g.y - 7}>
            {g.label}
          </text>
        </g>
      ))}
      {edges}
      {spec.nodes.map((n) => {
        const b = box(n);
        return (
          <g key={n.id} className={`fl-node${n.tone ? ` is-${n.tone}` : ""}`}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />
            <text x={b.cx} y={n.sub ? b.cy - 3 : b.cy + 4.5} textAnchor="middle" className="fl-label">
              {n.label}
            </text>
            {n.sub && (
              <text x={b.cx} y={b.cy + 12} textAnchor="middle" className="fl-sub">
                {n.sub}
              </text>
            )}
          </g>
        );
      })}
      {spec.notes?.map((t, i) => (
        <text key={i} x={t.x} y={t.y} textAnchor={t.anchor ?? "start"} className="fl-note">
          {t.text}
        </text>
      ))}
    </svg>
  );
}
