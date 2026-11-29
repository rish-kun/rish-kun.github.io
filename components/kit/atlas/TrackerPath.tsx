import type { CSSProperties } from "react";
import { trackerFlow as F } from "@/lib/kit/flagships";
import { Api, Cli, Dashboard, Database, Lock, Sheet, Station, Terminal, Title, Wire, route, type At } from "./parts";

/**
 * claude-tracker's data flow, drawn. The top box is a developer's machine:
 * Claude Code with the plugin writes transcripts, and cctrack parses them
 * there. One wire leaves the box, carrying the four things that are
 * uploaded. The bottom box is deployed once: the API stores usage in
 * Postgres and serves it to the dashboard, which reads it only through the
 * API (apps/web/src/api/hooks.ts).
 *
 * Stages of the one flow: a = local, b = the upload, c = the API and dashboard.
 * Every word is from `trackerFlow` (lib/kit/flagships.ts).
 */
const [PLUGIN, TRANSCRIPTS, CCTRACK] = F.local.nodes;
const [API, POSTGRES, DASHBOARD] = F.server.nodes;
const [WRITES, PARSED] = F.local.joins;
const [STORES, SERVES] = F.server.joins;
const ITEMS = F.wire.items;

/** cctrack is on both the machine's route and the wire's, and the API on the wire's and the server's. */
export const TRACKER_SKIP = { ab: 1, bc: 1 } as const;

/** A box with its name set into the top edge. */
function Zone({
  x,
  y,
  w,
  h,
  on,
  name,
  inset,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  on: "a" | "c";
  name: string;
  /** How far in the name starts: clear of the wire where it crosses the edge. */
  inset: number;
}) {
  const r = route(on, { a: 0, c: 0 });
  return (
    <g className={`a-zone ${r.className}`} style={r.style}>
      <rect x={x + 0.75} y={y + 0.75} width={w - 1.5} height={h - 1.5} rx="12" />
      <text className="a-zn" x={x + inset} y={y + 4}>
        {name}
      </text>
    </g>
  );
}

/** One of the things that are uploaded, lettered on the wire. */
function Item({ x, y, at, anchor, children }: { x: number; y: number; at: At; anchor?: "middle"; children: string }) {
  const r = route("b", at);
  return (
    <text className={`a-it ${r.className}`} style={r.style as CSSProperties} x={x} y={y} textAnchor={anchor}>
      {children}
    </text>
  );
}

export function TrackerWide() {
  const T = 82; // the machine's line
  const W = 188; // the wire
  const B = 294; // the server's line
  return (
    <svg className="atlas-svg atlas-wide" viewBox="0 0 640 366" aria-hidden="true" focusable="false">
      <Zone x={8} y={16} w={624} h={128} on="a" name={F.local.title} inset={50} />
      <Zone x={8} y={232} w={624} h={126} on="c" name={F.server.title} inset={50} />

      <Wire d={`M129 ${T}H279`} on="a" at={{ a: 1 }} head={[280, T, 0]} />
      <Wire d={`M318 ${T}H470`} on="a" at={{ a: 3 }} head={[471, T, 0]} />
      <Wire
        d={`M519 ${T}H596a10 10 0 0 1 10 10V${W - 10}a10 10 0 0 1-10 10H44a10 10 0 0 0-10 10V${B - 10}a10 10 0 0 0 10 10H78`}
        on="b"
        at={{ b: 1 }}
        head={[79, B, 0]}
        slow={760}
      />
      <Wire d={`M128 ${B}H274`} on="c" at={{ c: 1 }} head={[275, B, 0]} />
      {/* The API serves usage to the dashboard along the bottom, past Postgres: the dashboard never reads the database itself. */}
      <Wire d={`M104 317V330a10 10 0 0 0 10 10H486a10 10 0 0 0 10-10V321`} on="c" at={{ c: 3 }} head={[496, 320, -90]} slow={520} />

      <text className="a-eg" x="204" y={T - 8} textAnchor="middle">
        {WRITES}
      </text>
      <text className="a-eg" x="394" y={T - 8} textAnchor="middle">
        {PARSED}
      </text>
      <text className="a-eg" x="201" y={B - 8} textAnchor="middle">
        {STORES}
      </text>
      <text className="a-eg a-hl" x="300" y="344" textAnchor="middle">
        {SERVES}
      </text>

      {/* What crosses, lettered on the wire in reading order; the ink reaches the last one first. */}
      <Item x={92} y={W + 4} at={{ b: 17 }} anchor="middle">
        {ITEMS[0]}
      </Item>
      <Item x={198} y={W + 4} at={{ b: 15 }} anchor="middle">
        {ITEMS[1]}
      </Item>
      <Item x={320} y={W + 4} at={{ b: 12 }} anchor="middle">
        {ITEMS[2]}
      </Item>
      <Item x={470} y={W + 4} at={{ b: 9 }} anchor="middle">
        {ITEMS[3]}
      </Item>
      <g {...route("b", { b: 1 })}>
        <text className="a-tt" x="594" y={W - 18} textAnchor="end">
          <tspan className="a-n">{F.wire.n} </tspan>
          {F.wire.title}
        </text>
      </g>

      <g className="a-keep on-a" style={{ "--da": 5 } as CSSProperties}>
        <Lock x={166} y={124} />
        <text className="a-sub" x="178" y="129">
          <tspan className="a-nv">{F.local.keep.title}: </tspan>
          {F.local.keep.detail.toLowerCase()}
        </text>
      </g>

      <Station x={104} y={T} on="a" at={{ a: 0 }} text={<Title x={104} y={48} n={PLUGIN.n}>{PLUGIN.title}</Title>}>
        <Terminal />
      </Station>
      <Station x={300} y={T} on="a" at={{ a: 2 }} text={<Title x={300} y={48}>{TRANSCRIPTS.title}</Title>}>
        <Sheet />
      </Station>
      <Station x={496} y={T} on="ab" at={{ a: 4, b: 0 }} text={<Title x={496} y={48} n={CCTRACK.n}>{CCTRACK.title}</Title>}>
        <Cli />
      </Station>
      <Station x={104} y={B} on="bc" at={{ b: 23, c: 0 }} text={<Title x={104} y={260} n={API.n}>{API.title}</Title>}>
        <Api />
      </Station>
      <Station x={300} y={B} on="c" at={{ c: 2 }} text={<Title x={300} y={260}>{POSTGRES.title}</Title>}>
        <Database />
      </Station>
      <Station x={496} y={B} on="c" at={{ c: 15 }} text={<Title x={496} y={260} n={DASHBOARD.n}>{DASHBOARD.title}</Title>}>
        <Dashboard />
      </Station>
    </svg>
  );
}

export function TrackerTall() {
  const X = 48;
  const TX = 86;
  return (
    <svg className="atlas-svg atlas-tall" viewBox="0 0 320 616" aria-hidden="true" focusable="false">
      <Zone x={6} y={14} w={308} h={250} on="a" name={F.local.title} inset={72} />
      <Zone x={6} y={384} w={308} h={224} on="c" name={F.server.title} inset={72} />

      <Wire d={`M${X} 82V101`} on="a" at={{ a: 1 }} head={[X, 102, 90]} />
      <Wire d={`M${X} 147V167`} on="a" at={{ a: 3 }} head={[X, 168, 90]} />
      <Wire d={`M${X} 216V400`} on="b" at={{ b: 1 }} head={[X, 401, 90]} slow={620} />
      {/* Out of the API, one arm stores usage in Postgres, and the line carries on down to the dashboard, which it serves. */}
      <Wire d={`M${X} 449V478`} on="c" at={{ c: 1 }} />
      <Wire d={`M${X} 478H228`} on="c" at={{ c: 2 }} head={[229, 478, 0]} slow={320} />
      <Wire d={`M${X} 478V543`} on="c" at={{ c: 2 }} head={[X, 544, 90]} />

      <text className="a-eg" x={X + 9} y="95">
        {WRITES}
      </text>
      <text className="a-eg" x={X + 9} y="161">
        {PARSED}
      </text>
      <text className="a-eg" x="140" y="470" textAnchor="middle">
        {STORES}
      </text>
      <text className="a-eg" x={X + 9} y="516">
        {SERVES}
      </text>

      <g {...route("b", { b: 1 })}>
        <text className="a-tt" x={X + 16} y="290">
          <tspan className="a-n">{F.wire.n} </tspan>
          {F.wire.title}
        </text>
      </g>
      {ITEMS.map((t, i) => (
        <Item key={t} x={X + 16} y={309 + i * 18} at={{ b: 5 + i * 3 }}>
          {t}
        </Item>
      ))}

      <g className="a-keep on-a" style={{ "--da": 5 } as CSSProperties}>
        <Lock x={72} y={232} />
        <text className="a-sub a-nv" x="84" y="237">
          {F.local.keep.title}
        </text>
        <text className="a-sub" x="84" y="251">
          {F.local.keep.detail}
        </text>
      </g>

      <Station x={X} y={58} on="a" at={{ a: 0 }} text={<Title x={TX} y={62} n={PLUGIN.n} anchor="start">{PLUGIN.title}</Title>}>
        <Terminal />
      </Station>
      <Station x={X} y={124} on="a" at={{ a: 2 }} text={<Title x={TX - 6} y={128} anchor="start">{TRANSCRIPTS.title}</Title>}>
        <Sheet />
      </Station>
      <Station x={X} y={192} on="ab" at={{ a: 4, b: 0 }} text={<Title x={TX} y={196} n={CCTRACK.n} anchor="start">{CCTRACK.title}</Title>}>
        <Cli />
      </Station>
      <Station x={X} y={426} on="bc" at={{ b: 19, c: 0 }} text={<Title x={TX} y={430} n={API.n} anchor="start">{API.title}</Title>}>
        <Api />
      </Station>
      <Station x={258} y={478} on="c" at={{ c: 4 }} text={<Title x={258} y={526}>{POSTGRES.title}</Title>}>
        <Database />
      </Station>
      <Station x={X} y={570} on="c" at={{ c: 6 }} text={<Title x={TX + 6} y={574} n={DASHBOARD.n} anchor="start">{DASHBOARD.title}</Title>}>
        <Dashboard />
      </Station>
    </svg>
  );
}
