import { f } from "../art";
import { Head, Plate, R, Spread, at } from "../kit";
import { monthLabel, type Timeline } from "@/lib/timeline";

const { w: W, h: H } = R.tide;
const BASE = 590;
const RECENT = 8;

// one seigaiha scale: a half disc with nested arcs
const half = (x: number, r: number) => `M${f(x - r)} ${BASE}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${BASE}`;

// inner arcs of a crest, roughly one every 30 units
const rings = (r: number) => {
  const n = Math.max(0, Math.round(r / 30) - 1);
  return Array.from({ length: n }, (_, k) => (r * (k + 1)) / (n + 1));
};

export default function Tide({ timeline }: { timeline: Timeline }) {
  const first = timeline.months.findIndex((m) => m.total > 0);
  const months = timeline.months.slice(Math.max(0, first));
  const recent = months.slice(-RECENT);
  const past = months.slice(0, -RECENT);
  const sum = months.reduce((a, m) => a + m.total, 0);

  const px = (i: number) => 500 + ((i + 0.5) * 1840) / Math.max(1, past.length);
  const pr = (c: number) => (c ? 6 + Math.sqrt(c) * 4.3 : 0);
  const rx = (i: number) => 2520 + (i + 0.5) * 182;
  const rr = (c: number) => 22 + Math.sqrt(c) * 6.9;

  const years: { x: number; y: string }[] = [];
  past.forEach((m, i) => {
    if (m.month.endsWith("-01") || i === 0) years.push({ x: px(i) - 920 / past.length, y: m.month.slice(0, 4) });
  });

  return (
    <Spread id="tide" label="Commit history">
      <Plate ink="y" w={W} h={H}>
        <path d={`M3180 ${BASE}A390 390 0 0 1 3960 ${BASE}Z`} />
      </Plate>
      <Plate ink="p" w={W} h={H}>
        {recent.map((m, i) => (
          <g key={m.month}>
            <path className="ko" d={`${half(rx(i), rr(m.total) + 6)}Z`} />
            <path d={`${half(rx(i), rr(m.total))}Z`} fill={i === recent.length - 1 ? "url(#ht-p-60)" : undefined} />
            {rings(rr(m.total)).map((r) => (
              <path key={r} className="ln ko-ln" strokeWidth="6" d={half(rx(i), r)} />
            ))}
          </g>
        ))}
        <text className="d" x="3996" y="232" fontSize="120" textAnchor="end">
          潮
        </text>
      </Plate>
      <Plate ink="t" w={W} h={H}>
        {past.map((m, i) => {
          const r = pr(m.total);
          if (!r) return <circle key={m.month} cx={px(i)} cy={BASE - 5} r="2.5" />;
          return (
            <g key={m.month}>
              <path className="ko" d={`${half(px(i), r)}Z`} />
              <path className="ln" strokeWidth="3.4" d={half(px(i), r)} />
              {r > 16 && <path className="ln" strokeWidth="2.6" d={half(px(i), r * 0.66)} />}
              {r > 30 && <path className="ln" strokeWidth="2.6" d={half(px(i), r * 0.33)} />}
            </g>
          );
        })}
        {recent.map((m, i) => {
          const r = rr(m.total);
          return (
            <g key={m.month}>
              <path className="ko" d={`${half(rx(i), r + 6)}Z`} />
              <path className="ln" strokeWidth="8" d={half(rx(i), r)} />
            </g>
          );
        })}
        <path className="ln" strokeWidth="6" d={`M480 ${BASE}H${W - 40}`} />
        {years.map((y) => (
          <path key={y.y} className="ln" strokeWidth="4" d={`M${f(y.x)} ${BASE}v22`} />
        ))}
        <path className="ln" strokeWidth="3" strokeDasharray="3 9" d={`M2440 150V${H - 40}`} />
      </Plate>

      <div className="tx">
        <Head no="06" title="Tide table" jp="潮見表" hi="लहरें" w={W - 120} />

        <div className="col" style={at(60, 150, 390)}>
          <p className="lede">
            Every month I’ve pushed code since {monthLabel(months[0]?.month ?? "2020-06", true)}. One crest per month,
            taller when I shipped more.
          </p>
          <p className="tide-sum">
            <b>{sum.toLocaleString("en-US")}</b> commits · <b>{months.length}</b> months
          </p>
          <p className="fine">
            Default-branch commits I authored across public, private and organisation repositories, refreshed weekly
            from GitHub’s contributor stats. Private and org work is grouped by theme instead of named. Repositories
            with more than 10,000 commits are excluded by GitHub’s API.
          </p>
        </div>

        <p className="tag" style={at(500, 150)}>
          The full history
        </p>
        <p className="tag tag-p" style={at(2470, 150)}>
          The last {RECENT} months
        </p>
        {years.map((y) => (
          <p key={y.y} className="yr" style={at(y.x + 8, BASE + 6)}>
            {y.y}
          </p>
        ))}
        {recent.map((m, i) => (
          <div key={m.month} className="mo" style={at(rx(i) - 86, BASE + 12, 172)}>
            <p>
              <b>{monthLabel(m.month)}</b> {m.total.toLocaleString("en-US")}
            </p>
            <p className="mo-g">
              {[...m.groups]
                .sort((a, b) => b.commits - a.commits)
                .slice(0, 2)
                .map((g) => `${g.label.replace(/ \(.*\)$/, "").replace(/:.*$/, "")} ${g.commits}`)
                .join(" · ")}
            </p>
          </div>
        ))}
      </div>
    </Spread>
  );
}
