"use client";

import type { CSSProperties, ReactNode } from "react";
import { monthLabel, seriesAll, total, type Timeline } from "@/lib/timeline";
import { roughArrow, roughRect } from "./rough";

export type Rect = { x: number; y: number; w: number; h: number };

export const WORLD: Rect = { x: -140, y: -500, w: 3560, h: 2180 };

export const REGIONS = {
  hello: { x: -60, y: -90, w: 1240, h: 720 },
  timeline: { x: -60, y: -430, w: 1180, h: 260 },
  tracker: { x: 1300, y: -420, w: 1500, h: 980 },
  cache: { x: 1300, y: 640, w: 1500, h: 960 },
  more: { x: -60, y: 760, w: 1180, h: 660 },
  contact: { x: 2900, y: -420, w: 460, h: 1500 },
} satisfies Record<string, Rect>;

const at = (x: number, y: number, w?: number, h?: number, rot?: number): CSSProperties => ({
  left: x,
  top: y,
  width: w,
  height: h,
  transform: rot ? `rotate(${rot}deg)` : undefined,
});

/* ---------- drawn primitives ---------- */

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  tone = "plain",
  seed,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  tone?: "plain" | "blue" | "green" | "yellow" | "red" | "violet";
  seed: number;
}) {
  return (
    <div className={`cv-box tone-${tone}`} style={at(x, y, w, h)}>
      <svg viewBox={`-5 -5 ${w + 10} ${h + 10}`} aria-hidden>
        <path d={roughRect(w, h, seed)} />
      </svg>
      <b>{title}</b>
      {sub && <span>{sub}</span>}
    </div>
  );
}

type ArrowSpec = {
  from: [number, number];
  to: [number, number];
  bend?: number;
  label?: string;
  dy?: number;
  dashed?: boolean;
  tone?: "accent";
};

function Arrows({ w, h, list, seed }: { w: number; h: number; list: ArrowSpec[]; seed: number }) {
  return (
    <svg className="cv-arrows" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      {list.map((a, i) => {
        const { d, mid } = roughArrow(a.from[0], a.from[1], a.to[0], a.to[1], a.bend ?? 0, seed + i);
        return (
          <g key={i} className={a.tone === "accent" ? "is-accent" : undefined}>
            <path d={d} strokeDasharray={a.dashed ? "3 9" : undefined} />
            {a.label && (
              <text x={mid[0]} y={mid[1] + (a.dy ?? -12)} textAnchor="middle">
                {a.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Sticky({
  x,
  y,
  w = 230,
  rot = 0,
  tone = "yellow",
  children,
  lod,
}: {
  x: number;
  y: number;
  w?: number;
  rot?: number;
  tone?: "yellow" | "pink" | "blue" | "green";
  children: ReactNode;
  lod?: 1 | 2;
}) {
  return (
    <div className={`cv-sticky s-${tone} ${lod ? `lod${lod}` : ""}`} style={at(x, y, w, undefined, rot)}>
      {children}
    </div>
  );
}

function Note({ x, y, w, children, tone }: { x: number; y: number; w: number; children: ReactNode; tone?: "red" }) {
  return (
    <p className={`cv-note lod2 ${tone ? `n-${tone}` : ""}`} style={at(x, y, w)}>
      {children}
    </p>
  );
}

function Frame({
  name,
  rect,
  title,
  line,
  children,
  onFocus,
}: {
  name: string;
  rect: Rect;
  title: string;
  line: string;
  children: ReactNode;
  onFocus: (r: Rect) => void;
}) {
  return (
    <section className={`cv-frame f-${name}`} style={at(rect.x, rect.y, rect.w, rect.h)} aria-label={title}>
      <span className="cv-frame-tag">{title}</span>
      <div className="cv-frame-body">{children}</div>
      <button type="button" className="cv-frame-big" onClick={() => onFocus(rect)}>
        <strong>{title}</strong>
        <span>{line}</span>
        <em>click to zoom in</em>
      </button>
    </section>
  );
}

/* ---------- the board ---------- */

export default function BoardContent({ timeline, onFocus }: { timeline: Timeline; onFocus: (r: Rect) => void }) {
  const all = seriesAll(timeline);
  const max = Math.max(1, ...all.map((m) => m.commits));
  const peak = all.find((m) => m.commits === max);
  const T = REGIONS.tracker;
  const C = REGIONS.cache;
  const M = REGIONS.more;

  return (
    <>
      {/* ------------------------------ hello ------------------------------ */}
      <div className="cv-hello" style={at(0, 0, 660)}>
        <p className="cv-hand cv-hi">hi, this is my desk →</p>
        <h1>I'm Rishit. I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</h1>
        <p className="cv-sub">
          Computer science at BITS Pilani, class of '28. This whole board is my work: zoom into anything.
        </p>
      </div>

      <figure className="cv-photo" style={at(735, -52, 250, undefined, 3)}>
        <i className="cv-tape" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/avatar.jpeg" alt="Rishit Verma" draggable={false} />
        <figcaption>me</figcaption>
      </figure>

      <figure className="cv-photo is-drawn" style={at(960, 270, 210, undefined, -4)}>
        <i className="cv-tape" />
        <svg viewBox="0 0 200 150" role="img" aria-label="Drawing of Mount Fuji behind a city skyline">
          <rect width="200" height="150" className="sky" />
          <circle cx="150" cy="42" r="17" className="sun" />
          <path d="M18 112 L78 46 Q84 40 90 46 L96 52 Q100 47 104 52 L160 112 Z" className="fuji" />
          <path d="M70 55 L78 46 Q84 40 90 46 L96 52 Q100 47 104 52 L110 58 L101 62 L94 56 L86 63 L79 56 Z" className="snow" />
          <path
            d="M0 150 V118 H14 V104 H26 V118 H36 V96 H48 V118 H58 V110 H72 V90 H76 V78 H78 V90 H84 V118 H98 V106 H112 V118 H122 V100 H136 V118 H148 V110 H160 V94 H172 V118 H186 V108 H200 V150 Z"
            className="city"
          />
        </svg>
        <figcaption>Tokyo, where I grew up (a drawing until I add a real photo)</figcaption>
      </figure>

      <Sticky x={0} y={408} w={220} rot={-2} tone="yellow">
        I grew up in Tokyo. My family still lives there.
      </Sticky>
      <Sticky x={250} y={420} w={250} rot={1.5} tone="blue">
        Now on campus at BITS Pilani, Rajasthan: DVM, Wall Street Club, and CoSTAAn for APOGEE '27.
      </Sticky>
      <Sticky x={535} y={404} w={225} rot={-1} tone="pink">
        Right now I'm exploring agentic engineering and MLOps.
      </Sticky>

      <svg className="cv-arrows cv-free" style={at(1010, 60)} width={300} height={140} viewBox="0 0 300 140" aria-hidden>
        <path d={roughArrow(8, 108, 268, 40, -44, 91).d} />
        <text x={96} y={36} className="cv-hand">
          start here
        </text>
      </svg>

      {/* ------------------------------ timeline ------------------------------ */}
      <section className="cv-timeline" style={at(REGIONS.timeline.x, REGIONS.timeline.y, REGIONS.timeline.w, REGIONS.timeline.h)}>
        <header>
          <b>Every month since {all[0] ? monthLabel(all[0].month, true) : "2020"}</b>
          <span>
            {total(all).toLocaleString("en-US")} commits · live from timeline.json, refreshed{" "}
            {timeline.generatedAt.slice(0, 10)}
          </span>
        </header>
        <div className="cv-bars">
          {all.map((m) => (
            <i
              key={m.month}
              className={m === peak ? "is-peak" : undefined}
              style={{ height: `${Math.max(m.commits ? 1.2 : 0.4, (m.commits / max) * 100)}%` }}
              title={`${monthLabel(m.month, true)}: ${m.commits}`}
            >
              {m.month.endsWith("-01") && <em>{m.month.slice(0, 4)}</em>}
            </i>
          ))}
        </div>
        {peak && (
          <p className="cv-hand cv-peaknote">
            the tall one is {monthLabel(peak.month, true)}: {peak.commits.toLocaleString("en-US")} commits
          </p>
        )}
      </section>

      {/* ------------------------------ claude-tracker ------------------------------ */}
      <Frame
        name="tracker"
        rect={T}
        title="claude-tracker"
        line="Who on the team is using the Claude plan, without anyone's prompts leaving their laptop."
        onFocus={onFocus}
      >
        <header className="cv-fhead" style={at(48, 36, 1050)}>
          <h2>claude-tracker</h2>
          <p>
            I built this to track Claude Code plan usage across a team that shares Claude subscriptions. Rust CLI, Go
            API, Postgres, React.
          </p>
          <p className="cv-flinks">
            <a href="https://github.com/rish-kun/claude-tracker">github.com/rish-kun/claude-tracker ↗</a>
            <a href="https://claude-tracker-inky.vercel.app">live dashboard ↗</a>
          </p>
        </header>

        <div className="cv-zone" style={at(48, 218, 640, 450)}>
          <span>your laptop</span>
        </div>

        <Box x={80} y={262} w={230} h={78} title="Claude Code session" seed={11} />
        <Box x={80} y={410} w={230} h={84} title="session transcripts" sub="on disk" seed={12} />
        <Box x={80} y={556} w={230} h={86} title="cctrack plugin" sub="hooks + skill" tone="violet" seed={13} />
        <Box x={410} y={396} w={236} h={112} title="cctrack" sub="Rust CLI" tone="blue" seed={14} />
        <Box x={868} y={396} w={220} h={112} title="Go API" sub="/api/*" tone="green" seed={15} />
        <Box x={1210} y={280} w={236} h={88} title="Neon Postgres" seed={16} />
        <Box x={1210} y={520} w={236} h={92} title="React dashboard" sub="Vite" tone="yellow" seed={17} />

        <Arrows
          w={T.w}
          h={T.h}
          seed={40}
          list={[
            { from: [195, 344], to: [195, 404], label: "writes", dy: 4 },
            { from: [314, 452], to: [404, 452], label: "parses", dy: -10 },
            { from: [314, 592], to: [470, 514], bend: 26, label: "upload after every turn", dy: 34 },
            { from: [74, 590], to: [74, 306], bend: -46, dashed: true },
            { from: [652, 452], to: [860, 452], label: "counts only", tone: "accent", dy: -14 },
            { from: [1092, 430], to: [1204, 340], bend: -18 },
            { from: [1092, 474], to: [1204, 560], bend: 18 },
          ]}
        />
        <p className="cv-edge cv-hand" style={at(-4, 430, 70)}>
          no login, no session
        </p>

        <Note x={672} y={478} w={180}>
          tokens · model · speed · session metadata
        </Note>
        <Note x={336} y={612} w={340} tone="red">
          stays on this side, always: prompts, responses, file contents
        </Note>
        <Note x={770} y={262} w={330}>
          old CLI? it gets <code>426 Upgrade Required</code> and holds its usage locally until you update
        </Note>
        <Note x={848} y={540} w={300}>
          Google sign-in, only for the Workspace domains and emails I allow
        </Note>
        <Note x={1210} y={626} w={250}>
          per-device keys: I approve or revoke them here, and revoking is instant
        </Note>
        <Note x={1210} y={384} w={250}>
          also runs shared CLIProxyAPI pools, locally or over Tailscale
        </Note>

        <div className="cv-code" style={at(48, 716, 640, 222)}>
          <header>
            <i />
            <i />
            <i />
            <span>README.md · the whole repo in five lines</span>
          </header>
          <pre>
            <b>apps/cli</b>
            {"         Rust CLI (cctrack): Google login, transcript parsing, upload\n"}
            <b>apps/server</b>
            {"      Go API (/api/*), Postgres\n"}
            <b>apps/web</b>
            {"         Vite + React dashboards\n"}
            <b>plugin/cctrack</b>
            {"   Claude Code plugin (hooks + skill) that gates work on login\n"}
            <b>api/openapi.yaml</b>
            {" the API contract"}
          </pre>
        </div>

        <div className="cv-readout" style={at(724, 716, 420, 222)}>
          <header>CI · every push and pull request</header>
          <ul>
            <li>
              <i>✓</i> go test <span>against Postgres 17</span>
            </li>
            <li>
              <i>✓</i> cargo test --locked
            </li>
            <li>
              <i>✓</i> vitest + vite build
            </li>
            <li>
              <i>✓</i> plugin tests
            </li>
          </ul>
          <footer>release: 4 binaries · macOS + Linux musl · SHA-256</footer>
        </div>

        <Sticky x={1196} y={706} w={240} rot={2} tone="yellow" lod={1}>
          95 commits, almost all of them in October 2026.
        </Sticky>
        <Sticky x={1180} y={30} w={250} rot={-2.5} tone="pink" lod={1}>
          The server never sees a prompt. That's the whole design.
        </Sticky>
      </Frame>

      {/* ------------------------------ semantic-cache ------------------------------ */}
      <Frame
        name="cache"
        rect={C}
        title="semantic-cache"
        line="A C++20 cache in front of an LLM API. 100,000 vectors scanned in about 11 ms."
        onFocus={onFocus}
      >
        <header className="cv-fhead" style={at(48, 36, 1050)}>
          <h2>semantic-cache</h2>
          <p>
            An in-memory cache that sits in front of an LLM API, in C++20. Exact match first, then a nearest-neighbour
            scan over every stored embedding.
          </p>
          <p className="cv-flinks">
            <a href="https://github.com/rish-kun/semantic-cache">github.com/rish-kun/semantic-cache ↗</a>
          </p>
        </header>

        <Box x={48} y={236} w={150} h={76} title="prompt" seed={21} />
        <Box x={258} y={236} w={170} h={76} title="normalize" seed={22} />
        <Box x={490} y={222} w={200} h={104} title="exact match?" sub="hit: 0.00 ms" tone="yellow" seed={23} />
        <Box x={760} y={236} w={150} h={76} title="embed" seed={24} />
        <Box x={976} y={222} w={236} h={104} title="SIMD scan" sub="FlatVectorStore" tone="blue" seed={25} />
        <Box x={1290} y={236} w={160} h={76} title="LLM" sub="then store it" tone="red" seed={26} />
        <Arrows
          w={C.w}
          h={C.h}
          seed={60}
          list={[
            { from: [202, 274], to: [252, 274] },
            { from: [432, 274], to: [484, 274] },
            { from: [694, 274], to: [754, 274], label: "miss" },
            { from: [914, 274], to: [970, 274] },
            { from: [1216, 274], to: [1284, 274], label: "miss" },
          ]}
        />

        <div className="cv-bench" style={at(48, 400, 700, 330)}>
          <header>
            bench_vector_scan <span>Apple Silicon MacBook Air · NEON · Release · median of 10</span>
          </header>
          <table>
            <thead>
              <tr>
                <th>store × dim</th>
                <th>scalar</th>
                <th>SIMD</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[
                ["10,000 × 768", 3277, 1097, "2.99×"],
                ["100,000 × 768", 32714, 10943, "2.99×"],
                ["10,000 × 1536", 7438, 2740, "2.71×"],
                ["100,000 × 1024", 46691, 16335, "2.86×"],
              ].map(([label, scalar, simd, x]) => (
                <tr key={label as string}>
                  <td>{label}</td>
                  <td colSpan={2}>
                    <div className="cv-bar2">
                      <i style={{ width: `${Math.sqrt((scalar as number) / 46691) * 100}%` }}>
                        {(scalar as number).toLocaleString("en-US")} µs
                      </i>
                      <i className="is-simd" style={{ width: `${Math.sqrt((simd as number) / 46691) * 100}%` }}>
                        {(simd as number).toLocaleString("en-US")} µs
                      </i>
                    </div>
                  </td>
                  <td className="cv-x">{x}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <footer>bars on a square-root scale so the small rows stay readable</footer>
        </div>

        <div className="cv-code" style={at(790, 400, 660, 176)}>
          <header>
            <i />
            <i />
            <i />
            <span>./build/llmcache</span>
          </header>
          <pre>
            {"> What is a mutex in C++?\n"}
            <span className="c-miss">[ MISS: 54084.26ms | embed 140.98ms, search 0.00ms, llm 37247.75ms ]</span>
            {"\n> what   IS a MUTEX in c++?\n"}
            <span className="c-hit">[ HIT: 0.00ms ]</span>
          </pre>
        </div>

        <div className="cv-code lod2" style={at(790, 604, 660, 126)}>
          <pre>
            {"replacement_cost = latency_weight * generation_latency_seconds\n"}
            {"                 + token_weight * (input_tokens + output_tokens)\n"}
            {"priority = inflation + replacement_cost / max(size_bytes, 1)"}
          </pre>
        </div>

        <Note x={490} y={340} w={220}>
          same text after normalising? answer straight away
        </Note>
        <Note x={950} y={340} w={320}>
          one contiguous block of floats, NEON and AVX2 dot-product kernels
        </Note>

        <Sticky x={60} y={764} w={300} rot={-1.5} tone="yellow" lod={1}>
          Scanning takes ~11 ms. Embedding takes 90–100 ms. Search isn't the bottleneck, so I kept the flat store.
        </Sticky>
        <Sticky x={410} y={772} w={320} rot={1.5} tone="pink" lod={1}>
          None of the three embedding models I tested cleared my own bar, so I don't quote a hit rate.
        </Sticky>
        <Sticky x={800} y={762} w={300} rot={-1} tone="blue" lod={1}>
          Eviction is Greedy-Dual-Size: an answer that was slow and expensive to make gets to stay longer.
        </Sticky>
        <Sticky x={1150} y={770} w={290} rot={2} tone="green" lod={1}>
          Snapshots are CRC-32 checked. A corrupt one is left alone, never overwritten.
        </Sticky>
      </Frame>

      {/* ------------------------------ everything else ------------------------------ */}
      <Frame
        name="more"
        rect={M}
        title="also on my desk"
        line="Fest backends, campus systems, an agent harness, a Mac app."
        onFocus={onFocus}
      >
        <header className="cv-fhead" style={at(40, 30, 900)}>
          <h2>Also on my desk</h2>
          <p>Each of these becomes its own frame, drawn out the way claude-tracker is.</p>
        </header>
        {(
          [
            [
              "Oasis & Apogee backends",
              "Registration, payments, QR entry and food ordering for BITS Pilani's fests.",
              ["₹2 Cr+ revenue", "6,000+ participants", "50,000+ entry scans"],
              "red",
            ],
            [
              "Campus systems",
              "Hostel allocation for 5,000+ students as a multiple-knapsack problem, plus the welfare portal, an ERP and a complaints workflow.",
              ["Go", "Express.js", "MongoDB", "React"],
              "green",
            ],
            [
              "Agent harness",
              "A fixed agent loop and small plugins. A proposer suggests one change at a time; it stays only if it beats measured noise.",
              ["Python", "sandboxes", "evals", "private"],
              "violet",
            ],
            [
              "hushnote",
              "A meeting notebook for my Mac. Audio, transcripts and speaker labels all stay on it.",
              ["Swift", "WhisperKit", "SQLite"],
              "yellow",
            ],
            [
              "DealProof",
              "Checks what an acquisition target says about itself against outside records. Rules decide, not the model.",
              ["~770 tests", "FastAPI", "Postgres"],
              "blue",
            ],
            [
              "Openlane",
              "A job and internship finder that knows what you're actually eligible for.",
              ["579 commits in Oct 2026", "solo", "private"],
              "plain",
            ],
          ] as const
        ).map(([title, text, chips, tone], i) => (
          <article
            key={title}
            className={`cv-card tone-${tone}`}
            style={at(40 + (i % 3) * 376, 176 + Math.floor(i / 3) * 236, 348, 208)}
          >
            <svg viewBox="-5 -5 358 218" aria-hidden>
              <path d={roughRect(348, 208, 70 + i)} />
            </svg>
            <h3>{title}</h3>
            <p>{text}</p>
            <ul>
              {chips.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </article>
        ))}
      </Frame>

      {/* ------------------------------ contact + life ------------------------------ */}
      <div className="cv-contact" style={at(2900, -400, 440, undefined, 1.5)}>
        <p className="cv-hand">say hi</p>
        <h2>mail.rishit.verma@gmail.com</h2>
        <p>Write to me about engineering roles, or just to talk shop.</p>
        <p className="cv-flinks">
          <a href="mailto:mail.rishit.verma@gmail.com">Email ↗</a>
          <a href="https://github.com/rish-kun">GitHub ↗</a>
          <a href="https://linkedin.com/in/rish-kun">LinkedIn ↗</a>
          <a href="/resume.pdf">Resume ↗</a>
        </p>
      </div>

      <Sticky x={2920} y={-90} w={300} rot={-2} tone="green">
        Away from the keyboard: running, the gym, cooking, planning trips, finding new music, and hunting down deals on
        gadgets and clothes.
      </Sticky>

      <div className="cv-roles" style={at(2900, 250, 440)}>
        <p className="cv-hand">where I've been working</p>
        {(
          [
            ["Vitalize Healthcare", "Software engineering intern · May – Jul 2026", "NestJS backend on a FHIR schema, plugged into India's ABDM health network."],
            ["CoSTAAn, APOGEE '27", "Dept. of Visual Media · May 2026 – now", "Elected 1 of 9 from 1,100+ batchmates. I lead a 50-person product and design team."],
            ["The Wall Street Club", "Senior analyst · Sep 2024 – now", "A Redis Streams pipeline for live trading strategies, and a recruitment site that took 600+ applications."],
          ] as const
        ).map(([org, role, text], i) => (
          <article key={org} style={{ transform: `rotate(${[-1, 0.8, -0.5][i]}deg)` }}>
            <h3>{org}</h3>
            <span>{role}</span>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </>
  );
}
