import { monthLabel, type Timeline, type TimelineMonth } from "@/lib/timeline";
import { C, N, Stack, Wsh, line, rng, smooth, type Part } from "../Paint";
import type { P } from "../kit";
import { R, type Rect } from "../stops";

const BASE = 1238;
const X0 = 2700;
const X1 = 4300;
const RECENT = 8;

const fmt = (n: number) => n.toLocaleString("en-US");
const short = (label: string) => label.replace(/\s*\(.*?\)/g, "").replace(/:.*$/, "");

function peak(x: number, w: number, h: number, seed: number, c: string): Part {
  const r = rng(seed);
  const j = (v: number, a: number) => v + (r() - 0.5) * 2 * a;
  const top: P = [j(x, w * 0.06), BASE - h];
  const pts: P[] = [
    [x - w, BASE + 6],
    [j(x - w * 0.58, w * 0.05), BASE - h * j(0.4, 0.05)],
    [j(x - w * 0.24, w * 0.04), BASE - h * j(0.8, 0.04)],
    top,
    [j(x + w * 0.2, w * 0.04), BASE - h * j(0.84, 0.04)],
    [j(x + w * 0.52, w * 0.05), BASE - h * j(0.46, 0.05)],
    [x + w, BASE + 6],
  ];
  const shade: P[] = [top, pts[4], pts[5], pts[6], [x + w * 0.2, BASE + 6], [x + w * 0.06, BASE - h * 0.5]];
  const snow: P[] = [pts[2], top, pts[4], [x + w * 0.2, BASE - h * 0.7], [x + w * 0.07, BASE - h * 0.76], [x, BASE - h * 0.66], [x - w * 0.09, BASE - h * 0.75], [x - w * 0.2, BASE - h * 0.68]];
  return {
    u: <path d={smooth(pts, true, 0.2)} />,
    w: (
      <>
        <Wsh d={smooth(pts, true, 0.2)} c={c} o={0.62} e={0.25} />
        <path d={smooth(shade, true, 0.2)} fill={C.indigo} fillOpacity={0.24} />
      </>
    ),
    g: h > 250 ? <path d={smooth(snow, true, 0.15)} fill={C.white} fillOpacity={0.9} /> : null,
    i: (
      <>
        <path d={smooth(pts.slice(0, 7), false, 0.2)} strokeWidth={1.8} />
        <path
          d={[0.25, 0.42, 0.6, 0.78].map((t, k) => line([x + w * (0.08 + t * 0.2), BASE - h * (0.86 - t * 0.6)], [x + w * (0.02 + t * 0.2), BASE - h * (0.62 - t * 0.6)], seed + k, 1.5, 0)).join("")}
          strokeWidth={1}
          strokeOpacity={0.5}
        />
      </>
    ),
  };
}

function layout(months: TimelineMonth[]) {
  const recent = months.slice(-RECENT);
  const max = Math.max(1, ...months.map((m) => m.total));
  const step = (X1 - X0 - 240) / (RECENT - 1);
  return recent.map((m, k) => ({ m, x: X0 + 150 + k * step, h: 90 + Math.sqrt(m.total / max) * 610, w: 150 + Math.sqrt(m.total / max) * 70 }));
}

export function RangeArt({ timeline, full }: { timeline: Timeline; full: boolean }) {
  const months = timeline.months;
  const max = Math.max(1, ...months.map((m) => m.total));
  const n = months.length;
  // the far ridge: every month since 2020
  const far: P[] = [[X0 - 80, BASE + 6]];
  months.forEach((m, i) => {
    const x = X0 - 40 + (i / (n - 1)) * (X1 - X0 + 80);
    far.push([x - 6, BASE - 26 - Math.sqrt(m.total / max) * (full ? 640 : 330) * 0.55], [x + 5, BASE - 30 - Math.sqrt(m.total / max) * (full ? 640 : 330)]);
  });
  far.push([X1 + 80, BASE + 6]);
  const colours = ["#8c86b4", "#7f7fae", "#8a7fa8", "#7a78a6", "#857aa6", "#6f6f9e", "#5f6394", "#656493"];
  return (
    <g>
      <g className="wsh">
        <Wsh d={smooth(far, true, 0.12)} c="#8f8fba" o={full ? 0.6 : 0.32} e={0.3} ew={2.5} />
      </g>
      {full ? (
        <g className="ink ink-far">
          <path d={smooth(far.slice(1, -1), false, 0.12)} strokeWidth={1.4} />
        </g>
      ) : (
        <Stack parts={layout(months).map(({ x, h, w }, k) => peak(x, w, h, 3000 + k * 11, colours[k]))} />
      )}
    </g>
  );
}

export function RangeNotes({ timeline, full, setFull, onFocus }: { timeline: Timeline; full: boolean; setFull: (v: boolean) => void; onFocus: (r: Rect) => void }) {
  const months = timeline.months;
  const n = months.length;
  const max = Math.max(1, ...months.map((m) => m.total));
  const peaks = layout(months);
  const allTime = months.reduce((a, m) => a + m.total, 0);
  const years = months.map((m, i) => ({ m, i })).filter(({ m }) => m.month.endsWith("-01"));
  const tallest = months.reduce((a, m) => (m.total > a.total ? m : a), months[0]);
  return (
    <>
      <h2 className="title l0" style={{ left: 2640, top: 300 }}>
        <button type="button" onClick={() => onFocus(R.range)}>
          the commit range
        </button>
        <small>every peak is a month of my commits</small>
      </h2>
      <div className="n l1 range-ctl" style={{ left: 2650, top: 520 }}>
        <button type="button" onClick={() => setFull(!full)} aria-pressed={full}>
          {full ? "← back to the last eight months" : `see the whole range since ${months[0].month.slice(0, 4)} →`}
        </button>
      </div>

      {!full &&
        peaks.map(({ m, x, h }, k) => {
          const top = m.groups
            .slice()
            .sort((a, b) => b.commits - a.commits)
            .slice(0, 2);
          return (
            <div key={m.month} className="n peak" style={{ left: x - 100, top: BASE - h - 100 - (k % 2) * 34, width: 200 }}>
              <span className="l1 peak-m">
                {monthLabel(m.month)} · <b>{fmt(m.total)}</b>
              </span>
              <span className="l2 peak-g">{top.map((g) => `${short(g.label)} ${fmt(g.commits)}`).join(" · ")}</span>
            </div>
          );
        })}
      {full && (
        <>
          {years.map(({ m, i }) => (
            <div key={m.month} className="n l1 year" style={{ left: X0 - 40 + (i / (n - 1)) * (X1 - X0 + 80) - 8, top: BASE - 20 }}>
              {m.month.slice(0, 4)}
            </div>
          ))}
          <div className="n l1 peak" style={{ left: X0 - 40 + (months.indexOf(tallest) / (n - 1)) * (X1 - X0 + 80) - 250, top: BASE - 30 - Math.sqrt(tallest.total / max) * 640 - 60, width: 240 }}>
            <span className="peak-m">
              {monthLabel(tallest.month)} · <b>{fmt(tallest.total)}</b>
            </span>
          </div>
          <N x={2700} y={640} w={520} lod={1} cls="on-paper">
            <span className="num">{fmt(allTime)} commits</span>
            since June 2020: Python and Discord bots at school in Tokyo, a quiet stretch, then Pilani.
          </N>
        </>
      )}
      <N x={2790} y={1266} w={500} r={-0.5} cls="small">
        Default-branch commits I authored across public, private and organisation repos, refreshed weekly from GitHub&rsquo;s contributor stats (which skip repos over 10,000 commits). Private and org work is grouped by theme, not named.
      </N>
    </>
  );
}
