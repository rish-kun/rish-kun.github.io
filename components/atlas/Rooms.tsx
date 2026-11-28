"use client";

import { useMemo, useState } from "react";
import type { Room, RoomId } from "@/lib/plan";
import { fmt, monthLabel, peak, shortLabel, type Timeline } from "@/lib/timeline";

const GH = "https://github.com/rish-kun";
const MAIL = "mail.rishit.verma@gmail.com";

/* ───────────────────────── shared bits ───────────────────────── */

function Head({ room, links, year }: { room: Room; links?: [string, string][]; year?: string }) {
  return (
    <header className="r-head">
      <div className="r-title">
        <span className="r-no">{room.no}</span>
        <h2 id={`h-${room.id}`}>{room.name}</h2>
      </div>
      <div className="r-meta">
        <span>{room.meta}</span>
        {year && <span>{year}</span>}
        {links?.map(([label, href]) => (
          <a key={href} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            {label}
            <span aria-hidden> ↗</span>
          </a>
        ))}
      </div>
    </header>
  );
}

function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`note ${className}`}>{children}</p>;
}

function Fig({ children, label, min = 560 }: { children: React.ReactNode; label: string; min?: number }) {
  return (
    <figure className="fig" aria-label={label}>
      <div className="fig-scroll">
        <div style={{ minWidth: min }}>{children}</div>
      </div>
    </figure>
  );
}

/* ───────────────────────── 00 hello ───────────────────────── */

function Hello({ room }: { room: Room }) {
  return (
    <>
      <div className="hello-top">
        <span className="r-no">{room.no}</span>
        <img src="/avatar.jpeg" alt="" width={64} height={64} className="avatar" />
      </div>
      <h2 id={`h-${room.id}`} className="hello-h">
        Hi, I’m Rishit.
      </h2>
      <p className="r-lede">
        I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
      </p>
      <p>
        I’m a computer science student at BITS Pilani (2024–2028). I grew up in Tokyo, where my family still lives.
        At BITS I run the backends behind the cultural and tech fests and work on the university’s admin systems.
      </p>
      <p>
        I like systems you can check from the code and tests: explicit memory and cost budgets, checksummed
        persistence, reproducible benchmarks, and eval sets with hard negatives.
      </p>
      <p className="hello-now">Right now I’m exploring agentic engineering and MLOps.</p>
      <dl className="kv">
        <div>
          <dt>Off the keyboard</dt>
          <dd>Running and the gym, cooking, planning trips, finding new music, hunting for deals.</dd>
        </div>
        <div>
          <dt>Languages</dt>
          <dd>C++, Python, TypeScript, Go, Rust, Swift, SQL, Java</dd>
        </div>
      </dl>
      <Note className="hello-note">This building is my portfolio. Each room is something I built or did.</Note>
    </>
  );
}

/* ───────────────────────── 01 claude-tracker ───────────────────────── */

function TrackerFigure() {
  return (
    <svg viewBox="0 0 880 330" className="svg" role="img" aria-label="Data path: transcripts are parsed on the laptop by the Rust CLI, and only counts cross to the Go API, Postgres and dashboard.">
      <defs>
        <marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" className="fill-ink" />
        </marker>
        <marker id="ara" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" className="fill-accent" />
        </marker>
      </defs>
      {/* zones */}
      <text x="0" y="14" className="t-cap">Your laptop</text>
      <text x="880" y="14" className="t-cap" textAnchor="end">Cloud</text>
      <path d="M0 26h398" className="s-faint" />
      <path d="M482 26h398" className="s-faint" />

      {/* transcripts */}
      <g transform="translate(0 52)">
        <rect x="8" y="8" width="150" height="86" className="box ghost" />
        <rect x="4" y="4" width="150" height="86" className="box ghost" />
        <rect x="0" y="0" width="150" height="86" className="box" />
        <text x="14" y="26" className="t-mono">~/.claude/projects</text>
        <text x="14" y="46" className="t-mono">*.jsonl</text>
        <text x="14" y="72" className="t-sm">session transcripts</text>
      </g>
      <path d="M166 95h48" className="s-ink" markerEnd="url(#ar)" />
      <text x="190" y="86" className="t-tiny" textAnchor="middle">parse</text>
      <g transform="translate(222 52)">
        <rect width="168" height="86" className="box strong" />
        <text x="14" y="28" className="t-name">cctrack</text>
        <text x="14" y="48" className="t-sm">Rust CLI, runs locally</text>
        <text x="14" y="70" className="t-tiny">counts only</text>
      </g>
      <g transform="translate(222 196)">
        <rect width="168" height="86" className="box" />
        <text x="14" y="28" className="t-name">Plugin</text>
        <text x="14" y="48" className="t-sm">Claude Code hooks + skill</text>
        <text x="14" y="70" className="t-tiny">gates work on login</text>
      </g>
      <path d="M306 196v-52" className="s-ink" markerEnd="url(#ar)" />
      <text x="314" y="174" className="t-tiny">upload after</text>
      <text x="314" y="186" className="t-tiny">every turn</text>

      {/* the boundary */}
      <path d="M440 20v300" className="s-accent boundary" />
      <text x="440" y="326" className="t-accent" textAnchor="middle">the boundary</text>

      {/* counts cross */}
      <path d="M390 95h120" className="s-accent-w" markerEnd="url(#ara)" />
      <text x="452" y="86" className="t-accent" textAnchor="middle">counts</text>
      {/* content stops */}
      <g className="blocked">
        <path d="M150 248h276" className="s-faint dash" />
        <path d="M424 240l12 16M436 240l-12 16" className="s-accent" />
        <text x="14" y="244" className="t-tiny">prompts · responses · files</text>
        <text x="14" y="262" className="t-tiny">never leave the machine</text>
      </g>

      {/* cloud */}
      <g transform="translate(518 52)">
        <rect width="160" height="86" className="box strong" />
        <text x="14" y="28" className="t-name">Go API</text>
        <text x="14" y="48" className="t-sm">Google OAuth</text>
        <text x="14" y="70" className="t-tiny">Workspace allowlist</text>
      </g>
      <path d="M678 95h38" className="s-ink" markerEnd="url(#ar)" />
      <g transform="translate(722 52)">
        <rect width="158" height="86" className="box" />
        <text x="14" y="28" className="t-name">Postgres</text>
        <text x="14" y="48" className="t-sm">Neon</text>
        <text x="14" y="70" className="t-tiny">usage counts</text>
      </g>
      <path d="M800 138v58" className="s-ink" markerEnd="url(#ar)" />
      <g transform="translate(722 196)">
        <rect width="158" height="86" className="box" />
        <text x="14" y="28" className="t-name">Dashboard</text>
        <text x="14" y="48" className="t-sm">React + Vite</text>
        <text x="14" y="70" className="t-tiny">who used what, when</text>
      </g>
      <g transform="translate(518 196)">
        <rect width="160" height="86" className="box ghost-fill" />
        <text x="14" y="28" className="t-name">Admin</text>
        <text x="14" y="48" className="t-sm">approve / revoke</text>
        <text x="14" y="70" className="t-tiny">per-device keys, instantly</text>
      </g>
    </svg>
  );
}

function Tracker({ room }: { room: Room }) {
  return (
    <>
      <Head
        room={room}
        year="2026"
        links={[
          ["GitHub", `${GH}/claude-tracker`],
          ["Live dashboard", "https://claude-tracker-inky.vercel.app"],
        ]}
      />
      <p className="r-lede">
        My team shares Claude subscriptions, and nobody could see who was using how much. I built the tracker: a Rust
        CLI that reads Claude Code transcripts locally, a Go API on Postgres, a React dashboard, and a Claude Code
        plugin that keeps everyone logged in.
      </p>
      <div className="tracker-fig">
        <Fig label="claude-tracker data path" min={620}>
          <TrackerFigure />
        </Fig>
        <Note className="note-boundary">
          I wanted the privacy rule to be structural. The CLI only has counts to send.
        </Note>
      </div>
      <div className="cols3">
        <div>
          <h3>Gate</h3>
          <p>The plugin’s hooks block session work until you’re logged in, then upload usage after every turn.</p>
        </div>
        <div>
          <h3>Shared pools</h3>
          <p>CLIProxyAPI account pools run locally or over Tailscale. I approve or revoke each device’s key from the admin view.</p>
        </div>
        <div>
          <h3>Releases</h3>
          <p>
            CI tests all four parts on every push. Releases ship four macOS and Linux (musl) binaries with SHA-256
            checksums. Old CLIs get <code>426 Upgrade Required</code> and keep usage locally until they update.
          </p>
        </div>
      </div>
    </>
  );
}

/* ───────────────────────── 02 semantic-cache ───────────────────────── */

function CachePipeline() {
  const nodes: [number, string, string][] = [
    [0, "prompt", ""],
    [118, "normalize", ""],
    [250, "exact index", "hit → return"],
    [396, "embed", "miss"],
    [520, "flat scan", "NEON / AVX2"],
    [664, "≥ threshold?", "hit → return"],
    [772, "LLM API", "miss → insert"],
  ];
  return (
    <svg viewBox="0 0 880 76" className="svg" role="img" aria-label="Lookup path: prompt, normalize, exact index, embed, flat SIMD scan, threshold, then the LLM API on a miss.">
      <defs>
        <marker id="ar2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 8 4 0 8z" className="fill-ink" />
        </marker>
      </defs>
      {nodes.map(([x, label, sub], i) => (
        <g key={label} transform={`translate(${x} 0)`}>
          <circle cx="5" cy="24" r={i === 4 ? 5 : 3.5} className={i === 4 ? "fill-accent" : "fill-ink"} />
          <text x="0" y="50" className={i === 4 ? "t-name accent" : "t-sm strong"}>{label}</text>
          {sub && <text x="0" y="68" className="t-tiny">{sub}</text>}
          {i < nodes.length - 1 && (
            <path d={`M14 24H${nodes[i + 1][0] - x - 8}`} className="s-ink" markerEnd="url(#ar2)" />
          )}
        </g>
      ))}
    </svg>
  );
}

function ScanStrip() {
  const cells = 96;
  return (
    <svg viewBox="0 0 880 166" className="svg scan" role="img" aria-label="FlatVectorStore: 100,000 rows of 768 floats in one contiguous array, scanned in about 10.9 milliseconds.">
      {/* dimension line */}
      <path d="M0 14v12M880 14v12M0 20h880" className="s-faint" />
      <rect x="300" y="12" width="280" height="16" className="fill-paper" />
      <text x="440" y="24" className="t-tiny" textAnchor="middle">100,000 rows × 768 floats · one std::vector&lt;float&gt;</text>
      {/* the array */}
      <g transform="translate(0 40)">
        {Array.from({ length: cells }, (_, i) => (
          <rect key={i} x={i * (880 / cells)} y="0" width={880 / cells - 1.5} height="34" className="cell" />
        ))}
        <rect className="scan-fill" x="0" y="0" width="880" height="34" />
        <path className="scan-head" d="M0 -6v46" />
      </g>
      <text x="0" y="96" className="t-tiny">row 0</text>
      <text x="880" y="96" className="t-tiny" textAnchor="end">row 99,999</text>
      {/* readouts */}
      <g transform="translate(0 138)">
        <text x="0" y="0" className="t-big">10.9 ms</text>
        <text x="0" y="20" className="t-tiny">full scan, Apple Silicon, NEON</text>
        <text x="210" y="0" className="t-big">26.3 GiB/s</text>
        <text x="210" y="20" className="t-tiny">held from 1,000 to 100,000 vectors</text>
        <text x="440" y="0" className="t-big accent">2.99×</text>
        <text x="440" y="20" className="t-tiny">over the scalar loop</text>
      </g>
    </svg>
  );
}

function Cache({ room }: { room: Room }) {
  return (
    <>
      <Head room={room} year="2026" links={[["GitHub", `${GH}/semantic-cache`]]} />
      <p className="r-lede">
        An in-memory cache in C++20 that sits in front of an OpenAI-compatible LLM API. It checks a normalized exact
        match first, then runs a nearest-neighbour scan over prompt embeddings.
      </p>
      <Fig label="Lookup path" min={620}>
        <CachePipeline />
      </Fig>
      <div className="cache-scan">
        <Fig label="FlatVectorStore scan" min={620}>
          <ScanStrip />
        </Fig>
        <Note className="note-scan">One contiguous array, not a heap allocation per entry. The scan is mostly memory bandwidth.</Note>
      </div>
      <div className="cols3">
        <div>
          <h3>Eviction</h3>
          <p>
            A fixed memory budget with Greedy-Dual-Size eviction, weighted by generation latency and token count.
            Evictions remove an entry from every index in one step.
          </p>
        </div>
        <div>
          <h3>Snapshots</h3>
          <p>
            Versioned, CRC-32 checksummed binary snapshots: temp file, flush and sync, atomic rename. A corrupt snapshot
            is left alone, never overwritten.
          </p>
        </div>
        <div>
          <h3>Evals</h3>
          <p>
            190 labelled prompts in 25 clusters, 50 of them hard negatives like <q>sort a list in Python</q> vs{" "}
            <q>sort a list in C++</q>. Split 15/10 for calibration and held-out tests.
          </p>
        </div>
      </div>
      <Note className="note-honest">
        None of the local embedding models I tried hit zero false hits at 20% recall, so I quote the scan, not a hit
        rate.
      </Note>
    </>
  );
}

/* ───────────────────────── 03 fest ───────────────────────── */

function Fest({ room }: { room: Room }) {
  const stats: [string, string][] = [
    ["₹2 Cr+", "fest revenue through registration and payments"],
    ["6,000+", "participants"],
    ["50,000+", "TOTP QR entry checks across 100+ events"],
    ["50,000+", "food orders on a real-time Firestore backend"],
    ["10,000+", "emails and push notifications via SES, FCM and Celery"],
  ];
  return (
    <>
      <Head room={room} year="2025–26 · private" />
      <p className="r-lede">
        The production Django backend for Oasis and APOGEE, BITS Pilani’s cultural and tech fests: registration,
        payments, QR entry, notifications and food ordering.
      </p>
      <dl className="stats">
        {stats.map(([n, l], i) => (
          <div key={i}>
            <dt>{n}</dt>
            <dd>{l}</dd>
          </div>
        ))}
      </dl>
      <p className="small">
        Dockerized services behind NGINX with Cloudflare in front, rate limits, and admin access only through an
        IP-restricted SSH tunnel. Prometheus, Loki, Grafana and Sentry watch it.
      </p>
    </>
  );
}

/* ───────────────────────── 04 campus ───────────────────────── */

function Campus({ room }: { room: Room }) {
  // an illustrative allocation: bins (wings) filled under capacity
  const wings = [
    [0.92, 0.55],
    [1, 0.3],
    [0.84, 0.62],
    [0.96, 0.4],
    [0.7, 0.5],
  ];
  return (
    <>
      <Head room={room} year="2025–26 · private" />
      <p className="r-lede">
        BITS Pilani’s official hostel allocation for 5,000+ students, which I modelled as a capacity-constrained
        multiple-knapsack problem.
      </p>
      <Fig label="Wings as bins under capacity (illustrative)" min={300}>
        <svg viewBox="0 0 352 118" className="svg" aria-hidden>
          {wings.map(([fill, split], i) => {
            const x = i * 72;
            const hh = 80 * fill;
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <path d="M0 8h56" className="s-faint dash" />
                <rect x="0" y={88 - hh} width="56" height={hh * split} className="fill-ink-soft" />
                <rect x="0" y={88 - hh + hh * split} width="56" height={hh * (1 - split)} className="fill-accent-soft" />
                <path d="M0 8v80h56V8" className="s-ink" fill="none" />
                <text x="0" y="108" className="t-tiny">wing {String.fromCharCode(65 + i)}</text>
              </g>
            );
          })}
        </svg>
      </Fig>
      <p className="small">
        Express.js APIs and MongoDB enforce wing preferences and batch occupancy rules. I’m also building the Student
        Welfare Division portal redesign (React, Go) and internal ERP and complaints systems.
      </p>
    </>
  );
}

/* ───────────────────────── 05 harness ───────────────────────── */

function Harness({ room }: { room: Room }) {
  return (
    <>
      <Head room={room} year="2026 · private" />
      <p className="r-lede">
        A Python harness that improves an agent’s plugins one change at a time, and keeps a change only if it beats
        measured noise.
      </p>
      <Fig label="Proposer loop" min={420}>
        <svg viewBox="0 0 448 128" className="svg" aria-hidden>
          <defs>
            <marker id="ar3" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 8 4 0 8z" className="fill-ink" />
            </marker>
          </defs>
          <g>
            <rect x="0" y="20" width="100" height="56" className="box" />
            <text x="12" y="44" className="t-name">proposer</text>
            <text x="12" y="62" className="t-tiny">reads prior runs</text>
          </g>
          <path d="M100 48h36" className="s-ink" markerEnd="url(#ar3)" />
          <g>
            <rect x="140" y="20" width="110" height="56" className="box" />
            <text x="152" y="44" className="t-name">one change</text>
            <text x="152" y="62" className="t-tiny">to one plugin</text>
          </g>
          <path d="M250 48h36" className="s-ink" markerEnd="url(#ar3)" />
          <g>
            <rect x="290" y="20" width="158" height="56" className="box strong" />
            <text x="302" y="44" className="t-name">paired eval gate</text>
            <text x="302" y="62" className="t-tiny">same task, same seed</text>
          </g>
          <path d="M369 76v26H50V80" className="s-ink" fill="none" markerEnd="url(#ar3)" />
          <text x="210" y="118" className="t-tiny" textAnchor="middle">keep if it beats noise, else revert</text>
        </svg>
      </Fig>
      <ul className="ticks">
        <li>A grep test keeps the core from naming any domain, tool or answer format.</li>
        <li>Three trust boundaries: host CLI, sandboxed core, one sandboxed worker per task.</li>
        <li>The proposer never sees validation or test data. Every test look is logged.</li>
      </ul>
    </>
  );
}

/* ───────────────────────── 06 hushnote ───────────────────────── */

function Hushnote({ room }: { room: Room }) {
  const bars = useMemo(
    () => Array.from({ length: 60 }, (_, i) => Math.round((3 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37)) * 16) * 2) / 2),
    [],
  );
  return (
    <>
      <Head room={room} year="2026" links={[["GitHub", `${GH}/hushnote`]]} />
      <p className="r-lede">
        A local-first meeting notebook for Apple Silicon Macs. It records system audio, transcribes and labels speakers
        on-device, and rejects any summary claim it can’t cite.
      </p>
      <Fig label="Numbered takes" min={340}>
        <svg viewBox="0 0 376 70" className="svg" aria-hidden>
          {[0, 1, 2].map((t) => (
            <g key={t} transform={`translate(${t * 128} 0)`}>
              <rect width="120" height="40" className="box" />
              {bars.slice(t * 20, t * 20 + 20).map((h, i) => (
                <rect key={i} x={6 + i * 5.5} y={(40 - h) / 2} width="2" height={h} className="fill-ink-soft" />
              ))}
              <text x="0" y="58" className="t-tiny">take_0{t + 1}.caf</text>
            </g>
          ))}
        </svg>
      </Fig>
      <ul className="ticks">
        <li>CoreAudio process taps, no virtual device. 48 kHz mono, written incrementally, so a crash never leaves an empty file.</li>
        <li>Two WhisperKit passes: live while recording, then accuracy-first after Stop. FluidAudio for speakers, SQLite FTS5 for search.</li>
      </ul>
    </>
  );
}

/* ───────────────────────── 07 dealproof ───────────────────────── */

function DealProof({ room }: { room: Room }) {
  return (
    <>
      <Head
        room={room}
        year="2026"
        links={[
          ["GitHub", `${GH}/contextcon`],
          ["Live", "https://dealproof-web-527967664479.asia-south1.run.app"],
        ]}
      />
      <p className="r-lede">
        An acquisition-screening agent from ContextCon 05. It checks a seller’s claims against outside records and
        won’t email anyone without a named human’s approval.
      </p>
      <ul className="ledger" aria-label="Claim ledger states">
        <li><i className="st st-ok" />supported</li>
        <li><i className="st st-no" />contradicted</li>
        <li><i className="st st-q" />cannot_verify</li>
        <li><i className="st st-n" />not_checked</li>
      </ul>
      <ul className="ticks">
        <li>Deterministic policy rules, not an LLM, make the final call. About 770 pytest tests.</li>
        <li>Resumable Postgres workers with <code>FOR UPDATE SKIP LOCKED</code> and 60 s leases, plus a per-case credit budget.</li>
      </ul>
    </>
  );
}

/* ───────────────────────── 08 openlane ───────────────────────── */

function Openlane({ room, timeline }: { room: Room; timeline: Timeline }) {
  const oct = timeline.months.find((m) => m.month === "2026-10");
  const n = oct?.groups.find((g) => g.label.startsWith("Openlane"))?.commits ?? 579;
  return (
    <>
      <Head room={room} year="2026" />
      <p className="r-lede">An eligibility-aware job and internship finder backed by live employer inventories.</p>
      <div className="big-num">
        <span>{fmt(n)}</span>
        <small>commits in October 2026, my biggest single workstream on the record</small>
      </div>
      <p className="small">The repository is private, so there’s no link.</p>
    </>
  );
}

/* ───────────────────────── 09 record ───────────────────────── */

function Record({ room, timeline }: { room: Room; timeline: Timeline }) {
  const [all, setAll] = useState(false);
  const months = all ? timeline.months : timeline.months.slice(-8);
  const [sel, setSel] = useState<number | null>(null);
  const max = Math.max(...months.map((m) => m.total), 1);
  const cur = months[sel ?? months.length - 1] ?? months[months.length - 1];
  const top = peak(timeline);
  const W = 560;
  const H = 210;
  const bw = W / months.length;
  return (
    <>
      <Head room={room} year={`${fmt(timeline.total)} commits`} />
      <div className="record">
        <div className="record-chart">
          <div className="seg" role="group" aria-label="Time range">
            <button type="button" aria-pressed={!all} onClick={() => { setAll(false); setSel(null); }}>
              Last 8 months
            </button>
            <button type="button" aria-pressed={all} onClick={() => { setAll(true); setSel(null); }}>
              Since {timeline.months[0]?.month.slice(0, 4)}
            </button>
          </div>
          <svg viewBox={`0 0 ${W} ${H + 22}`} className="svg bars" role="img" aria-label={`Monthly commits. Peak: ${monthLabel(top.month, "long")}, ${fmt(top.total)} commits.`} onMouseLeave={() => setSel(null)}>
            {[0.5, 1].map((f) => (
              <path key={f} d={`M0 ${H - H * f + 0.5}H${W}`} className="s-faint dash" />
            ))}
            <text x={W} y={10} className="t-tiny" textAnchor="end">{fmt(max)}</text>
            {months.map((m, i) => {
              const h = Math.max(m.total ? 1.5 : 0, (m.total / max) * (H - 14));
              const on = cur === m;
              return (
                <g key={m.month}>
                  <rect
                    x={i * bw}
                    y={0}
                    width={bw}
                    height={H}
                    fill="transparent"
                    onMouseEnter={() => setSel(i)}
                    onClick={() => setSel(i)}
                  />
                  <rect
                    x={i * bw + Math.min(2, bw * 0.15)}
                    y={H - h}
                    width={Math.max(1, bw - Math.min(4, bw * 0.3))}
                    height={h}
                    className={on ? "fill-accent" : "fill-ink-soft"}
                    pointerEvents="none"
                  />
                  {(!all || m.month.endsWith("-01")) && (
                    <text x={i * bw + (all ? 0 : bw / 2)} y={H + 16} className="t-tiny" textAnchor={all ? "start" : "middle"}>
                      {all ? m.month.slice(0, 4) : monthLabel(m.month)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <label className="sr-only" htmlFor="rec-month">Month</label>
          <input
            id="rec-month"
            className="rec-range"
            type="range"
            min={0}
            max={months.length - 1}
            value={sel ?? months.length - 1}
            onChange={(e) => setSel(Number(e.target.value))}
            aria-valuetext={`${monthLabel(cur.month, "long")}: ${fmt(cur.total)} commits`}
          />
        </div>
        <div className="record-side" aria-live="polite">
          <p className="rec-month">{monthLabel(cur.month, "long")}</p>
          <p className="rec-total">
            {fmt(cur.total)} <span>commits</span>
          </p>
          <ol className="rec-groups">
            {cur.groups.slice(0, 6).map((g) => (
              <li key={g.label}>
                <span>{g.url ? <a href={g.url} target="_blank" rel="noreferrer">{shortLabel(g.label)}</a> : shortLabel(g.label)}</span>
                <span>{fmt(g.commits)}</span>
              </li>
            ))}
            {cur.groups.length > 6 && <li className="more">+{cur.groups.length - 6} more</li>}
          </ol>
        </div>
      </div>
      <p className="tiny">
        Default-branch commits from GitHub’s contributor stats, refreshed weekly. Private and org repos are grouped by
        theme, not named. Repos over 10,000 commits are excluded by the API.
      </p>
    </>
  );
}

/* ───────────────────────── 10 experience ───────────────────────── */

function Experience({ room }: { room: Room }) {
  const jobs = [
    {
      role: "Software engineering intern",
      org: "Vitalize Healthcare",
      when: "May – Jul 2026",
      pts: [
        "Built backend in a NestJS monorepo on a FHIR schema, and integrated the platform as a UHI node on India’s ABDM network.",
        "Containerized services on AWS EC2; frontend on Cloudflare Workers.",
        "Shipped 20+ screens by directing coding agents held to the design system through skills and MCP.",
      ],
    },
    {
      role: "CoSTAAn, APOGEE ’27",
      org: "Dept. of Visual Media, BITS",
      when: "May 2026 – now",
      pts: [
        "Elected 1 of 9 from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
        "Directing a ₹1.6 Cr+ budget for 6,000+ expected attendees.",
        "Leading a 50-person product and design team.",
      ],
    },
    {
      role: "Senior analyst",
      org: "The Wall Street Club, BITS",
      when: "Sep 2024 – now",
      pts: [
        "Integrated 5Swans, a Singapore quant firm, through a Redis Streams pipeline for live strategies.",
        "Built the club’s website, a recruitment platform (600+ applications) and an investing tracker.",
        "Wrote 7+ equity research theses.",
      ],
    },
  ];
  return (
    <>
      <Head room={room} />
      <div className="jobs">
        {jobs.map((j) => (
          <article key={j.org}>
            <p className="job-when">{j.when}</p>
            <h3>{j.role}</h3>
            <p className="job-org">{j.org}</p>
            <ul>
              {j.pts.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}

/* ───────────────────────── 11 contact ───────────────────────── */

function Contact({ room }: { room: Room }) {
  return (
    <>
      <div className="hello-top">
        <span className="r-no">{room.no}</span>
      </div>
      <h2 id={`h-${room.id}`} className="hello-h small-h">
        Write to me.
      </h2>
      <p className="r-lede">I’m happy to talk about engineering roles or anything technical.</p>
      <a className="mail" href={`mailto:${MAIL}`}>
        {MAIL}
      </a>
      <ul className="contact-links">
        <li><a href={GH} target="_blank" rel="noreferrer">GitHub <span aria-hidden>↗</span></a></li>
        <li><a href="https://linkedin.com/in/rish-kun" target="_blank" rel="noreferrer">LinkedIn <span aria-hidden>↗</span></a></li>
        <li><a href="/resume.pdf">Résumé (PDF)</a></li>
        <li><a href="/plain/">Plain version of this site</a></li>
      </ul>
    </>
  );
}

/* ───────────────────────── registry ───────────────────────── */

export function RoomBody({ room, timeline }: { room: Room; timeline: Timeline }) {
  const map: Record<RoomId, React.ReactNode> = {
    hello: <Hello room={room} />,
    tracker: <Tracker room={room} />,
    cache: <Cache room={room} />,
    fest: <Fest room={room} />,
    campus: <Campus room={room} />,
    harness: <Harness room={room} />,
    hushnote: <Hushnote room={room} />,
    dealproof: <DealProof room={room} />,
    openlane: <Openlane room={room} timeline={timeline} />,
    record: <Record room={room} timeline={timeline} />,
    experience: <Experience room={room} />,
    contact: <Contact room={room} />,
  };
  return <>{map[room.id]}</>;
}

export function Cover({ room, timeline }: { room: Room; timeline: Timeline }) {
  const big = room.id === "record" ? fmt(timeline.total) : room.cover.big;
  return (
    <div className={`cover ${room.cover.serif ? "is-serif" : ""} ${room.flagship ? "is-flag" : ""}`} aria-hidden>
      <p className="cover-big">{big}</p>
      <p className="cover-small">{room.cover.small}</p>
    </div>
  );
}
