import { BUTI, kangura, stampGrid } from "../art";
import { Chips, Head, Plate, R, Spread, Stamp, at } from "../kit";

const { w: W, h: H } = R.tracker;

// the fort: my laptop
const F = { x: 520, y: 560, w: 980, h: 620 };
const GATE = { x: 1500, y: 830 };
const wallTop = kangura(F.x, F.y, F.w, 70, 40);
const butis = stampGrid(F.x + 10, F.y + 20, F.w - 20, F.h - 30, 92, 7, (x, y) => (x > 930 && y > 700) || (x < 930 && y > 1040) || (x < 800 && y < 640));

const SHEETS = [
  { y: 640, label: "prompts" },
  { y: 790, label: "responses" },
  { y: 940, label: "file contents" },
];

const COUNTS = [
  { x: 1612, y: 716, t: "token counts" },
  { x: 1650, y: 772, t: "model usage" },
  { x: 1612, y: 858, t: "speed" },
  { x: 1650, y: 914, t: "session metadata" },
];

const CI = [
  ["api", "Go tests against Postgres 17"],
  ["cli", "cargo test --locked"],
  ["dashboard", "TypeScript · Vitest · Vite"],
  ["plugin", "plugin tests"],
];

function Torii() {
  // seen front-on, standing on the boundary
  return (
    <g transform={`translate(${GATE.x + 28} ${GATE.y})`}>
      <path d="M-190 -238Q0 -206 190 -238L176 -196Q0 -170 -176 -196Z" />
      <rect x="-150" y="-150" width="300" height="26" />
      <rect x="-13" y="-196" width="26" height="50" />
      <path d="M-122 -196L-98 -196L-88 140L-134 140Z" />
      <path d="M122 -196L98 -196L88 140L134 140Z" />
    </g>
  );
}

export default function Tracker() {
  return (
    <Spread id="tracker" label="claude-tracker">
      <Plate ink="y" w={W} h={H}>
        <rect x={F.x} y={F.y} width={F.w} height={F.h} />
        {SHEETS.map((s) => (
          <rect key={s.y} className="ko" x="580" y={s.y} width="300" height="118" />
        ))}
        <rect x="1860" y="760" width="270" height="140" fill="url(#ht-y-40)" />
        <rect x="2456" y="742" width="200" height="34" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={520 + i * 236} y="1296" width="212" height="128" />
        ))}
      </Plate>

      <Plate ink="p" w={W} h={H}>
        {butis.map((b, i) => (
          <path key={i} d={BUTI} transform={`translate(${b.x} ${b.y}) rotate(${b.r}) scale(.62)`} />
        ))}
        {SHEETS.map((s) => (
          <rect key={s.y} className="ko" x="566" y={s.y - 14} width="328" height="146" />
        ))}
        <rect className="ko" x="960" y="740" width="440" height="180" />
        <Torii />
        <Stamp x={760} y={1118} text="持出禁止" size={36} rot={-7} />
        {COUNTS.map((c) => (
          <circle key={c.t} cx={c.x - 18} cy={c.y + 15} r="9" />
        ))}
        {/* dashboard bars */}
        {[58, 96, 44, 120, 82].map((h, i) => (
          <rect key={i} x={2474 + i * 34} y={914 - h} width="22" height={h} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={1836 + i * 265} cy="1322" r="17" />
        ))}
      </Plate>

      <Plate ink="t" w={W} h={H}>
        {/* fort wall, with a gap where the gate stands */}
        <path
          className="ln"
          strokeWidth="14"
          strokeLinejoin="miter"
          d={`M${F.x + F.w} ${GATE.y - 200}L${F.x + F.w} ${F.y}M${F.x} ${F.y}L${F.x} ${F.y + F.h}L${F.x + F.w} ${F.y + F.h}L${
            F.x + F.w
          } ${GATE.y + 150}`}
        />
        <path className="ln" strokeWidth="14" strokeLinejoin="round" d={wallTop} />
        {/* transcript sheets */}
        {SHEETS.map((s) => (
          <g key={s.y}>
            <rect className="ln" x="580" y={s.y} width="300" height="118" strokeWidth="5" />
            <path className="ln" strokeWidth="3" d={`M604 ${s.y + 62}h200M604 ${s.y + 80}h252M604 ${s.y + 98}h160`} />
            <path className="ln" strokeWidth="5" d={`M880 ${s.y + 59}H930`} />
          </g>
        ))}
        <path className="ln" strokeWidth="5" d="M930 699V999M930 830H962" />
        <path d="M958 818L980 830L958 842Z" />
        {/* cctrack */}
        <rect x="980" y="760" width="400" height="140" rx="4" />
        <text className="d ko" x="1180" y="842" fontSize="58" textAnchor="middle">
          cctrack
        </text>
        <text className="m ko" x="1180" y="878" fontSize="19" textAnchor="middle" letterSpacing="2">
          RUST CLI
        </text>
        {/* the only line out */}
        <path className="ln" strokeWidth="8" strokeDasharray="2 18" strokeLinecap="round" d="M1392 830H1846" />
        <path d="M1846 814L1872 830L1846 846Z" />
        {/* go api */}
        <rect className="ln" x="1860" y="760" width="270" height="140" strokeWidth="6" />
        <path className="ln" strokeWidth="6" d="M2130 830H2196M2372 830H2446" />
        <path d="M2190 818L2210 830L2190 842ZM2440 818L2460 830L2440 842Z" />
        {/* postgres */}
        <path className="ln" strokeWidth="6" d="M2210 772v116a80 24 0 0 0 160 0v-116" />
        <ellipse className="ln" cx="2290" cy="772" rx="80" ry="24" strokeWidth="6" />
        <path className="ln" strokeWidth="4" d="M2210 812a80 24 0 0 0 160 0M2210 852a80 24 0 0 0 160 0" />
        {/* dashboard */}
        <rect className="ln" x="2456" y="742" width="200" height="184" strokeWidth="6" />
        <path className="ln" strokeWidth="6" d="M2456 776h200" />
        {/* release tags */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <path
              className="ln"
              strokeWidth="5"
              d={`M${546 + i * 236} 1296h186v128h-186l-26 -32v-64z`}
            />
            <circle className="ln" cx={546 + i * 236} cy="1360" r="9" strokeWidth="4" />
          </g>
        ))}
        {/* CI punch card */}
        <rect className="ln" x="1600" y="1296" width="1060" height="128" strokeWidth="5" />
        <path className="ln" strokeWidth="3" strokeDasharray="6 8" d="M1865 1296v128M2130 1296v128M2395 1296v128" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} className="ln" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d={`M${1826 + i * 265} 1318l8 9l14 -17`} />
        ))}
      </Plate>

      <div className="tx">
        <Head no="02" title="claude-tracker" jp="関所" hi="दरवाज़ा" w={W - 120} />

        <div style={at(70, 170, 390)} className="col">
          <h2 className="name">claude-tracker</h2>
          <p className="kicker">cctrack · 2026 · Rust, Go, Postgres, React</p>
          <p className="lede">
            A team that shares Claude subscriptions needs to know who is using the plan. I wanted that answer without
            anyone’s prompts leaving their laptop.
          </p>
          <p>
            So a Rust CLI reads Claude Code session transcripts on your own machine and uploads token counts, model
            usage, speed and session metadata to a Go API on Neon Postgres. A React dashboard shows the team.
          </p>
          <p className="fine">
            ※ Shared CLIProxyAPI account pools work locally or over Tailscale. Each device gets its own key, which an
            admin approves or revokes from the dashboard. Token revocation is instant.
          </p>
          <Chips items={["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"]} />
          <p className="links">
            <a href="https://github.com/rish-kun/claude-tracker">GitHub</a>
            <a href="https://claude-tracker-inky.vercel.app">Live dashboard</a>
          </p>
        </div>

        <h3 className="big mis" data-t="Only counts leave the machine." style={at(516, 150, 2140)}>
          Only counts leave the machine.
        </h3>

        <p className="tag" style={at(560, 590)}>
          Inside my laptop
        </p>
        {SHEETS.map((s) => (
          <p key={s.y} className="lbl" style={at(604, s.y + 16)}>
            {s.label}
          </p>
        ))}
        <p className="note" style={at(980, 914, 370)}>
          Parses session transcripts here, on the laptop. Prompts, responses and files never leave.
        </p>
        <p className="note" style={at(960, 1080, 500)}>
          <b>The seal says 持出禁止:</b> not to be taken out. That’s the whole design.
        </p>

        <p className="tag tag-p" style={at(1536, 520)}>
          The gate
        </p>
        <p className="note" style={at(1540, 990, 250)}>
          A Claude Code plugin (hooks and a skill) stands here. No active login, no session. It uploads usage after
          every turn.
        </p>

        {COUNTS.map((c) => (
          <p key={c.t} className="count" style={at(c.x, c.y)}>
            {c.t}
          </p>
        ))}

        <p className="lbl lbl-c lbl-d" style={at(1860, 806, 270)}>
          Go API
        </p>
        <p className="lbl lbl-c" style={at(2196, 940, 190)}>
          Neon Postgres
        </p>
        <p className="lbl lbl-c" style={at(2456, 940, 200)}>
          React dashboard
        </p>
        <p className="note" style={at(1790, 560, 400)}>
          <b>Who gets in:</b> Google OAuth, limited to the Workspace domains or allowlisted emails I configure.
        </p>
        <p className="note" style={at(2240, 560, 410)}>
          <b>426 Upgrade Required:</b> an older CLI holds its usage locally until it’s updated, then sends it.
        </p>
        <p className="note" style={at(1830, 1010, 820)}>
          Everything to the right of the wall sees numbers only. I never have to trust the server with text it
          doesn’t have.
        </p>

        <p className="tag" style={at(520, 1244)}>
          Releases
        </p>
        {[0, 1, 2, 3].map((i) => (
          <p key={i} className="rel" style={at(566 + i * 236, 1316, 156)}>
            <b>binary {i + 1}/4</b>
            sha-256 ✓
          </p>
        ))}
        <p className="fine" style={at(680, 1249, 800)}>
          Four macOS and Linux musl binaries per release, each with a SHA-256 checksum.
        </p>

        <p className="tag" style={at(1600, 1244)}>
          CI, every push and pull request
        </p>
        {CI.map(([k, v], i) => (
          <p key={k} className="ci" style={at(1616 + i * 265, 1312, 190)}>
            <b>{k}</b>
            {v}
          </p>
        ))}
      </div>
    </Spread>
  );
}
