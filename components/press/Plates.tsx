import type { ReactNode } from "react";
import timeline from "@/lib/timeline-fallback.json";
import { EDITIONS, MONTH_LONG, fmt } from "@/lib/books";
import { Flow, type FlowSpec } from "./Flow";

/* ---------------------------- flow plates ---------------------------- */

export const FLOWS: Record<string, { spec: FlowSpec; title: string }> = {
  "claude-tracker": {
    title: "claude-tracker data flow: transcripts are parsed on the machine; only counts cross to the API.",
    spec: {
      w: 760,
      h: 330,
      groups: [{ x: 16, y: 34, w: 228, h: 280, label: "On your machine", accent: true }],
      nodes: [
        { id: "s", x: 40, y: 58, w: 180, label: "Claude Code", sub: "session transcripts" },
        { id: "c", x: 40, y: 150, w: 180, label: "cctrack", sub: "Rust CLI · parses locally", tone: "solid" },
        { id: "p", x: 40, y: 242, w: 180, label: "Claude Code plugin", sub: "login gate · per-turn upload" },
        { id: "g", x: 410, y: 50, w: 160, label: "Google OAuth", sub: "domain or email allowlist" },
        { id: "a", x: 410, y: 150, w: 160, label: "Go API", sub: "device keys · 426 for old CLIs" },
        { id: "d", x: 410, y: 250, w: 160, label: "Neon Postgres" },
        { id: "w", x: 610, y: 150, w: 136, label: "React dashboard", sub: "approve · revoke" },
      ],
      edges: [
        { from: "s", to: "c", label: "read" },
        { from: "p", to: "c", label: "after each turn" },
        { from: "c", to: "a", label: "counts only", accent: true, side: "h" },
        { from: "g", to: "a" },
        { from: "a", to: "d" },
        { from: "a", to: "w", side: "h" },
      ],
      notes: [{ x: 315, y: 196, text: "prompts, responses, files stay", anchor: "middle" }],
    },
  },
  "semantic-cache": {
    title: "semantic-cache lookup path: exact match, then a SIMD flat scan, then the LLM and a budgeted insert.",
    spec: {
      w: 800,
      h: 336,
      nodes: [
        { id: "q", x: 16, y: 30, w: 110, label: "Prompt" },
        { id: "n", x: 160, y: 30, w: 118, label: "Normalize" },
        { id: "x", x: 312, y: 30, w: 150, label: "Exact index", sub: "normalized match" },
        { id: "r", x: 640, y: 30, w: 144, label: "Cached answer", tone: "solid" },
        { id: "e", x: 312, y: 140, w: 150, label: "Embed", sub: "local model" },
        { id: "f", x: 490, y: 140, w: 150, label: "Flat scan", sub: "NEON · AVX2", tone: "accent" },
        { id: "l", x: 490, y: 246, w: 150, label: "LLM API", sub: "OpenAI-compatible" },
        { id: "i", x: 664, y: 246, w: 120, label: "Insert", sub: "GDS eviction" },
      ],
      edges: [
        { from: "q", to: "n" },
        { from: "n", to: "x" },
        { from: "x", to: "r", label: "hit", side: "h" },
        { from: "x", to: "e", label: "miss", side: "v" },
        { from: "e", to: "f", side: "h" },
        { from: "f", to: "r", label: "≥ threshold", side: "v", accent: true },
        { from: "f", to: "l", label: "below", side: "v" },
        { from: "l", to: "i", side: "h" },
      ],
      notes: [{ x: 16, y: 326, text: "Warm state persists as a versioned CRC-32 snapshot, written via temp file and atomic rename." }],
    },
  },
  "fest-backend": {
    title: "Fest backend: traffic through Cloudflare and NGINX to Django; Celery fans out email and push; full observability.",
    spec: {
      w: 780,
      h: 330,
      groups: [{ x: 360, y: 34, w: 404, h: 196, label: "Docker services" }],
      nodes: [
        { id: "u", x: 16, y: 62, w: 140, label: "Fest apps & sites" },
        { id: "c", x: 190, y: 62, w: 140, label: "Cloudflare", sub: "DDoS · rate limits" },
        { id: "n", x: 380, y: 62, w: 110, label: "NGINX" },
        { id: "d", x: 520, y: 62, w: 224, label: "Django", sub: "registration · payments · QR entry", tone: "solid" },
        { id: "q", x: 520, y: 158, w: 224, label: "Celery queues" },
        { id: "s", x: 450, y: 266, w: 140, label: "Amazon SES", sub: "transactional email" },
        { id: "f", x: 624, y: 266, w: 140, label: "FCM", sub: "push notifications" },
        { id: "a", x: 190, y: 158, w: 140, label: "Admin", sub: "IP-restricted SSH tunnel" },
        { id: "o", x: 16, y: 266, w: 314, label: "Prometheus · Loki · Grafana · Sentry", tone: "quiet" },
      ],
      edges: [
        { from: "u", to: "c" },
        { from: "c", to: "n" },
        { from: "n", to: "d" },
        { from: "d", to: "q" },
        { from: "q", to: "s", side: "v" },
        { from: "q", to: "f", side: "v" },
        { from: "a", to: "n", dashed: true, side: "h" },
      ],
    },
  },
  "five-thousand-beds": {
    title: "Hostel allocation as a multiple-knapsack problem: students with preferences packed into capacity-limited wings.",
    spec: {
      w: 760,
      h: 290,
      nodes: [
        { id: "s", x: 16, y: 120, w: 180, label: "5,000+ students", sub: "wing preferences · batch" },
        { id: "a", x: 268, y: 120, w: 190, label: "Allocator", sub: "Express.js API · MongoDB", tone: "solid" },
        { id: "w1", x: 556, y: 24, w: 188, label: "Wing", sub: "capacity c₁" },
        { id: "w2", x: 556, y: 96, w: 188, label: "Wing", sub: "capacity c₂" },
        { id: "w3", x: 556, y: 168, w: 188, label: "Wing", sub: "capacity c₃" },
        { id: "w4", x: 556, y: 240, w: 188, label: "…", tone: "quiet", h: 34 },
      ],
      edges: [
        { from: "s", to: "a" },
        { from: "a", to: "w1", side: "h" },
        { from: "a", to: "w2", side: "h" },
        { from: "a", to: "w3", side: "h" },
      ],
      notes: [{ x: 363, y: 206, text: "batch-specific occupancy rules", anchor: "middle" }],
    },
  },
  harness: {
    title: "Harness trust boundaries: a host process brokers model and tool calls to a sandboxed core and one sandboxed worker per task.",
    spec: {
      w: 780,
      h: 330,
      groups: [
        { x: 16, y: 34, w: 748, h: 282, label: "Host CLI process" },
        { x: 236, y: 82, w: 330, h: 214, label: "Sandboxed core", accent: true },
        { x: 590, y: 82, w: 156, h: 214, label: "Workers, one per task" },
      ],
      nodes: [
        { id: "b", x: 36, y: 162, w: 172, label: "Broker", sub: "allow-listed egress" },
        { id: "p", x: 256, y: 108, w: 136, label: "Proposer", sub: "one change" },
        { id: "g", x: 412, y: 108, w: 136, label: "Gate", sub: "beats paired noise?", tone: "accent" },
        { id: "k", x: 256, y: 222, w: 292, label: "Kernel + ordered plugins", sub: "plugins change often · kernel rarely", tone: "solid" },
        { id: "w1", x: 606, y: 108, w: 124, label: "Worker", sub: "sandboxed" },
        { id: "w2", x: 606, y: 222, w: 124, label: "Worker", sub: "sandboxed" },
      ],
      edges: [
        { from: "b", to: "k", label: "JSON lines", side: "h" },
        { from: "p", to: "g", side: "h" },
        { from: "g", to: "k", label: "keep or drop", side: "v" },
        { from: "k", to: "w2", side: "h" },
      ],
    },
  },
  hushnote: {
    title: "hushnote pipeline: CoreAudio tap to CAF takes, two WhisperKit passes, diarisation, SQLite, and a summariser that must cite.",
    spec: {
      w: 770,
      h: 320,
      nodes: [
        { id: "t", x: 16, y: 34, w: 170, label: "CoreAudio tap", sub: "system audio, no virtual device" },
        { id: "c", x: 210, y: 34, w: 160, label: "CAF takes", sub: "48 kHz mono, incremental" },
        { id: "l", x: 400, y: 34, w: 160, label: "WhisperKit, live", sub: "while recording" },
        { id: "f", x: 400, y: 140, w: 160, label: "WhisperKit, full", sub: "after Stop" },
        { id: "d", x: 594, y: 140, w: 160, label: "FluidAudio", sub: "who spoke when" },
        { id: "q", x: 594, y: 252, w: 160, label: "SQLite", sub: "GRDB · FTS5" },
        { id: "s", x: 400, y: 252, w: 160, label: "Summariser", sub: "llama-server or cloud" },
        { id: "k", x: 210, y: 252, w: 160, label: "Citation check", sub: "uncited claims rejected", tone: "accent" },
      ],
      edges: [
        { from: "t", to: "c" },
        { from: "c", to: "l", dashed: true },
        { from: "c", to: "f", side: "h" },
        { from: "f", to: "d" },
        { from: "d", to: "q", side: "v" },
        { from: "q", to: "s" },
        { from: "s", to: "k", accent: true },
      ],
    },
  },
  dealproof: {
    title: "DealProof: entity check, claim checks into a ledger, deterministic policy, then named human approval before a send-once email.",
    spec: {
      w: 780,
      h: 300,
      nodes: [
        { id: "c", x: 16, y: 34, w: 110, label: "Case" },
        { id: "e", x: 156, y: 34, w: 176, label: "Entity check", sub: "corroborating identifiers" },
        { id: "k", x: 362, y: 34, w: 170, label: "Claim checks", sub: "Crustdata + web" },
        { id: "l", x: 562, y: 34, w: 202, label: "Claim ledger", sub: "every verdict cited", tone: "solid" },
        { id: "p", x: 562, y: 144, w: 202, label: "Policy rules", sub: "deterministic, not an LLM" },
        { id: "a", x: 362, y: 144, w: 170, label: "Named approval", sub: "a person signs off", tone: "accent" },
        { id: "s", x: 156, y: 144, w: 176, label: "Send once", sub: "immutable · idempotent" },
      ],
      edges: [
        { from: "c", to: "e" },
        { from: "e", to: "k" },
        { from: "k", to: "l" },
        { from: "l", to: "p", side: "v" },
        { from: "p", to: "a" },
        { from: "a", to: "s" },
      ],
      notes: [
        { x: 16, y: 252, text: "Verdicts: supported · contradicted · cannot_verify · not_checked" },
        { x: 16, y: 276, text: "Workers: SELECT … FOR UPDATE SKIP LOCKED, 60 s leases · per-case credit budget in a cost ledger" },
      ],
    },
  },
};

/** Portrait versions of the flagship plates, drawn for a single page or a phone. */
export const FLOWS_TALL: Record<string, FlowSpec> = {
  "claude-tracker": {
    w: 480,
    h: 548,
    groups: [{ x: 12, y: 34, w: 456, h: 226, label: "On your machine", accent: true }],
    nodes: [
      { id: "s", x: 32, y: 60, w: 196, label: "Claude Code", sub: "session transcripts" },
      { id: "p", x: 252, y: 60, w: 196, label: "Claude Code plugin", sub: "login gate · per-turn upload" },
      { id: "c", x: 142, y: 178, w: 196, label: "cctrack", sub: "Rust CLI · parses locally", tone: "solid" },
      { id: "a", x: 12, y: 352, w: 210, label: "Go API", sub: "device keys · 426 for old CLIs" },
      { id: "g", x: 258, y: 352, w: 210, label: "Google OAuth", sub: "domain or email allowlist" },
      { id: "d", x: 12, y: 468, w: 210, label: "Neon Postgres" },
      { id: "w", x: 258, y: 468, w: 210, label: "React dashboard", sub: "approve · revoke" },
    ],
    edges: [
      { from: "s", to: "c", label: "read", side: "v" },
      { from: "p", to: "c", label: "after each turn", side: "v" },
      { from: "c", to: "a", label: "counts only", accent: true, side: "v", lx: 248, ly: 306 },
      { from: "g", to: "a", side: "h" },
      { from: "a", to: "d", side: "v" },
      { from: "a", to: "w", side: "v" },
    ],
    notes: [{ x: 248, y: 288, text: "prompts, responses, files stay" }],
  },
  "semantic-cache": {
    w: 480,
    h: 560,
    nodes: [
      { id: "q", x: 30, y: 16, w: 170, label: "Prompt" },
      { id: "n", x: 30, y: 100, w: 170, label: "Normalize" },
      { id: "x", x: 30, y: 184, w: 170, label: "Exact index", sub: "normalized match" },
      { id: "e", x: 30, y: 276, w: 170, label: "Embed", sub: "local model" },
      { id: "f", x: 30, y: 368, w: 170, label: "Flat scan", sub: "NEON · AVX2", tone: "accent" },
      { id: "l", x: 30, y: 460, w: 170, label: "LLM API", sub: "OpenAI-compatible" },
      { id: "r", x: 290, y: 276, w: 170, label: "Cached answer", tone: "solid" },
      { id: "i", x: 290, y: 460, w: 170, label: "Insert", sub: "GDS eviction" },
    ],
    edges: [
      { from: "q", to: "n", side: "v" },
      { from: "n", to: "x", side: "v" },
      { from: "x", to: "e", label: "miss", side: "v" },
      { from: "e", to: "f", side: "v" },
      { from: "f", to: "l", label: "below", side: "v" },
      { from: "x", to: "r", label: "hit", side: "h", lx: 245, ly: 236 },
      { from: "f", to: "r", label: "≥ threshold", side: "h", accent: true, lx: 245, ly: 352 },
      { from: "l", to: "i", side: "h" },
    ],
    notes: [{ x: 30, y: 548, text: "Warm state persists as a CRC-32 checksummed snapshot." }],
  },
};

export function FlowPlate({ slug, variant = "auto" }: { slug: string; variant?: "auto" | "wide" | "tall" }) {
  const f = FLOWS[slug];
  if (!f) return null;
  const tall = FLOWS_TALL[slug];
  if (!tall || variant === "wide") return <Flow spec={f.spec} title={f.title} />;
  if (variant === "tall") return <Flow spec={tall} title={f.title} />;
  return (
    <>
      <div className="fl-wide">
        <Flow spec={f.spec} title={f.title} />
      </div>
      <div className="fl-tall">
        <Flow spec={tall} title={f.title} />
      </div>
    </>
  );
}

/* ------------------------- custom plate: II.2 ------------------------ */

/** One contiguous allocation, scanned four floats at a time. */
export function MemoryPlate() {
  const rows = 9;
  const cols = 30;
  const cw = 18;
  const ch = 16;
  const ox = 86;
  const oy = 58;
  const hit = 5;
  const cells: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isRow = r === hit;
      const lane = isRow && c >= 8 && c < 12;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={ox + c * cw}
          y={oy + r * ch}
          width={cw - 2}
          height={ch - 2}
          rx="1.5"
          className={lane ? "mp-lane" : isRow ? "mp-row" : "mp-cell"}
        />,
      );
    }
  }
  const qy = 18;
  return (
    <svg className="fl" viewBox="0 0 720 260" role="img" aria-label="FlatVectorStore: one contiguous row-major float array; each row is one 768-dimensional embedding, scanned in SIMD lanes.">
      <text x="16" y={qy + 12} className="fl-sub" textAnchor="start">query</text>
      {Array.from({ length: cols }, (_, c) => (
        <rect key={c} x={ox + c * cw} y={qy} width={cw - 2} height={ch - 2} rx="1.5" className={c >= 8 && c < 12 ? "mp-lane" : "mp-q"} />
      ))}
      <path d={`M${ox + 8 * cw} ${qy + ch + 4}h${4 * cw - 2}`} className="mp-brace" />
      {cells}
      {Array.from({ length: rows }, (_, r) => (
        <text key={r} x={ox - 12} y={oy + r * ch + 11} textAnchor="end" className={r === hit ? "fl-label mp-idx" : "fl-sub"}>
          {r === rows - 1 ? "99,999" : r === hit ? "row i" : String(r)}
        </text>
      ))}
      <path d={`M${ox + cols * cw + 6} ${oy}v${rows * ch - 2}`} className="mp-brace" />
      <text x={ox + cols * cw + 14} y={oy + 14} className="fl-sub">one</text>
      <text x={ox + cols * cw + 14} y={oy + 28} className="fl-sub">std::vector</text>
      <text x={ox + cols * cw + 14} y={oy + 42} className="fl-sub">&lt;float&gt;</text>
      <text x={ox} y={oy + rows * ch + 28} className="fl-note">
        Each row is one 768-d embedding, stored back to back. NEON multiplies 4 floats per instruction, AVX2 8.
      </text>
    </svg>
  );
}

/* ------------------------ custom plate: VIII.1 ----------------------- */

type RawMonth = { month: string; total: number; groups: { label: string; commits: number }[] };

/** Every month of 2026 against October, with Openlane's share in the second colour. */
export function OctoberPlate() {
  const months = (timeline as { months: RawMonth[] }).months.filter((m) => m.month.startsWith("2026"));
  const max = Math.max(...months.map((m) => m.total));
  const bw = 44;
  const gap = 14;
  const h = 180;
  const ox = 30;
  return (
    <svg className="fl" viewBox={`0 0 ${ox + months.length * (bw + gap) + 10} ${h + 60}`} role="img" aria-label="Monthly commits in 2026. October is the tallest month; most of it is Openlane.">
      {months.map((m, i) => {
        const ol = m.groups.filter((g) => g.label.startsWith("Openlane")).reduce((s, g) => s + g.commits, 0);
        const th = (m.total / max) * h;
        const oh = (ol / max) * h;
        const x = ox + i * (bw + gap);
        return (
          <g key={m.month}>
            <rect x={x} y={20 + h - th} width={bw} height={th} className="oc-bar" rx="1.5" />
            {oh > 0 && <rect x={x} y={20 + h - oh} width={bw} height={oh} className="oc-ol" rx="1.5" />}
            <text x={x + bw / 2} y={h + 40} textAnchor="middle" className="fl-sub">
              {MONTH_LONG[Number(m.month.slice(5)) - 1].slice(0, 3)}
            </text>
            {(ol > 0 || i === months.length - 1) && (
              <text x={x + bw / 2} y={20 + h - th - 8} textAnchor="middle" className="fl-label">
                {fmt(m.total)}
              </text>
            )}
          </g>
        );
      })}
      <line x1={ox - 6} x2={ox + months.length * (bw + gap)} y1={20 + h} y2={20 + h} className="oc-base" />
    </svg>
  );
}

/* ------------------------- colophon sparkline ------------------------ */

export function PrintingRun({ slug }: { slug: string }) {
  const e = EDITIONS[slug];
  const max = Math.max(1, ...e.series.map((s) => s.commits));
  const n = e.series.length;
  const bw = Math.min(22, 300 / Math.max(1, n));
  const w = n * bw;
  return (
    <svg className="run" viewBox={`0 0 ${w} 44`} width={w} height="44" role="img" aria-label={`Commits per month, ${e.series.map((s) => `${s.month}: ${s.commits}`).join(", ")}`}>
      {e.series.map((s, i) => {
        const hh = s.commits ? Math.max(1.5, (s.commits / max) * 40) : 0;
        return <rect key={s.month} x={i * bw + 1} y={42 - hh} width={Math.max(1, bw - 3)} height={hh} rx="1" />;
      })}
      <line x1="0" x2={w} y1="43.5" y2="43.5" className="run-base" />
    </svg>
  );
}
