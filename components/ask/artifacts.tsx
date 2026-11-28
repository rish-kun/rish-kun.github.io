"use client";

import { useState } from "react";
import { ALSO_BUILT, LINKS } from "@/lib/me";
import type { ArtifactId } from "./script";

export function Artifact({ id, onAsk }: { id: ArtifactId; onAsk: (q: string) => void }) {
  if (id === "projects") return <Projects onAsk={onAsk} />;
  if (id === "lookup") return <Lookup />;
  if (id === "neon") return <Neon />;
  if (id === "bench") return <Bench />;
  if (id === "leaves") return <Leaves />;
  return <TokyoMap />;
}

const label = "font-mono text-[11px] text-mute";

/* ───────────── projects: the skim path ───────────── */
function Projects({ onAsk }: { onAsk: (q: string) => void }) {
  const flagships = [
    {
      name: "claude-tracker",
      year: "2026",
      line: "I track Claude Code usage across a team that shares subscriptions. Only counts leave your machine.",
      stack: "Rust · Go · PostgreSQL · React",
      href: LINKS.tracker,
      ask: "How does claude-tracker work?",
      stat: "4 components in CI",
    },
    {
      name: "semantic-cache",
      year: "2026",
      line: "A C++20 cache in front of an LLM API, built around a contiguous SIMD vector scan.",
      stack: "C++20 · NEON / AVX2 · CMake",
      href: LINKS.cache,
      ask: "Show me semantic-cache",
      stat: "100k × 768 in 10.9 ms",
    },
  ];
  return (
    <div className="p-5 sm:p-6">
      <p className={label}>start here</p>
      <div className="mt-3 grid gap-3">
        {flagships.map((p) => (
          <div key={p.name} className="rounded-xl border border-line bg-paper p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h3 className="whitespace-nowrap text-[19px] font-semibold tracking-tight">{p.name}</h3>
              <span className="whitespace-nowrap font-mono text-[11px] text-acc">{p.stat}</span>
            </div>
            <p className="mt-1.5 text-[14.5px] leading-snug">{p.line}</p>
            <p className={`${label} mt-2`}>{p.stack}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
              <button
                onClick={() => onAsk(p.ask)}
                className="rounded-full bg-ink px-3 py-1.5 font-medium text-paper transition-transform hover:-translate-y-px"
              >
                Ask me about it
              </button>
              <a
                href={p.href}
                className="rounded-full border border-line px-3 py-1.5 font-medium hover:border-ink"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        ))}
      </div>

      <p className={`${label} mt-6`}>also built</p>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {ALSO_BUILT.map((p) => (
          <li key={p.name} className="py-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[14.5px] font-semibold">
                {p.href ? (
                  <a href={p.href} className="underline decoration-line underline-offset-4 hover:decoration-ink">
                    {p.name} ↗
                  </a>
                ) : (
                  p.name
                )}
              </span>
              <span className="shrink-0 text-right font-mono text-[10.5px] text-mute">{p.stack}</span>
            </div>
            <p className="mt-0.5 text-[13.5px] leading-snug text-mute">{p.line}</p>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] font-medium">
        <a href={LINKS.email} className="text-acc hover:underline">{LINKS.emailText}</a>
        <a href={LINKS.resume} className="hover:underline">Resume (PDF)</a>
        <a href={LINKS.github} className="hover:underline">GitHub</a>
        <a href={LINKS.linkedin} className="hover:underline">LinkedIn</a>
      </div>
    </div>
  );
}

/* ───────────── lookup pipeline diagram ───────────── */
type Path = "exact" | "semantic" | "miss";
const NODES = [
  { id: "norm", y: 8, title: "normalize the prompt", sub: "case, whitespace" },
  { id: "exact", y: 78, title: "exact-match index", sub: "hash lookup" },
  { id: "embed", y: 148, title: "embed the prompt", sub: "768-d vector" },
  { id: "scan", y: 218, title: "SIMD scan", sub: "FlatVectorStore, NEON / AVX2" },
  { id: "thr", y: 288, title: "similarity ≥ threshold?", sub: "best neighbour" },
  { id: "llm", y: 358, title: "call the LLM API", sub: "then store and index" },
];
const ON: Record<Path, string[]> = {
  exact: ["norm", "exact"],
  semantic: ["norm", "exact", "embed", "scan", "thr"],
  miss: ["norm", "exact", "embed", "scan", "thr", "llm"],
};
const TIME: Record<Path, Record<string, string>> = {
  exact: { exact: "0.00 ms" },
  semantic: { embed: "89.7 ms", scan: "10.9 ms" },
  miss: { embed: "140.98 ms", scan: "0.00 ms", llm: "37,247.75 ms" },
};
const NOTE: Record<Path, string> = {
  exact:
    "Same prompt, different case or spacing. The normalized string is already in the index, so nothing is embedded and nothing is scanned.",
  semantic:
    "A paraphrase. 89.7 ms is the median embedding time for embeddinggemma; 10.9 ms is the scan over 100,000 × 768 vectors. I measured the two separately.",
  miss: "Timings from the sample run in my README, on an empty store: the LLM call is 37 of the 54 seconds. That call is what a hit saves.",
};

function Lookup() {
  const [path, setPath] = useState<Path>("semantic");
  const on = ON[path];
  const exit = path === "exact" ? "exact" : path === "semantic" ? "thr" : "llm";
  return (
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className={label}>send a</span>
        {(["exact", "semantic", "miss"] as Path[]).map((p) => (
          <button
            key={p}
            onClick={() => setPath(p)}
            aria-pressed={path === p}
            className={`rounded-full px-3 py-1 text-[13px] font-medium transition-colors ${
              path === p ? "bg-acc text-acc-ink" : "border border-line hover:border-ink"
            }`}
          >
            {p === "exact" ? "repeat" : p === "semantic" ? "paraphrase" : "new prompt"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 520 406" className="mt-4 w-full" role="img" aria-label="llmcache lookup pipeline">
        {/* spine */}
        {NODES.slice(0, -1).map((n, i) => {
          const live = on.includes(n.id) && on.includes(NODES[i + 1].id);
          return (
            <line
              key={n.id}
              x1={130}
              x2={130}
              y1={n.y + 40}
              y2={NODES[i + 1].y}
              stroke={live ? "var(--acc)" : "var(--line)"}
              strokeWidth={live ? 2 : 1.5}
              className={live ? "ask-flow" : undefined}
            />
          );
        })}
        {/* exits to "return" */}
        {(["exact", "thr", "llm"] as const).map((id) => {
          const n = NODES.find((x) => x.id === id)!;
          const live = exit === id;
          const y = n.y + 20;
          return (
            <g key={id}>
              <path
                d={`M 260 ${y} H 360 V 203 H 380`}
                fill="none"
                stroke={live ? "var(--ok)" : "var(--line)"}
                strokeWidth={live ? 2 : 1.5}
                className={live ? "ask-flow" : undefined}
              />
              <text x={270} y={y - 6} fontSize="10.5" fill={live ? "var(--ok)" : "var(--mute)"} fontFamily="var(--f-mono)">
                {id === "llm" ? "response" : "hit"}
              </text>
            </g>
          );
        })}
        {NODES.map((n) => {
          const live = on.includes(n.id);
          const t = TIME[path][n.id];
          return (
            <g key={n.id} opacity={live ? 1 : 0.38} style={{ transition: "opacity .3s" }}>
              <rect
                x={0.75}
                y={n.y}
                width={259}
                height={40}
                rx={9}
                fill="var(--paper)"
                stroke={live ? "var(--ink)" : "var(--line)"}
                strokeWidth={1.5}
              />
              <text x={13} y={n.y + 17} fontSize="13" fontWeight={600} fill="var(--ink)">
                {n.title}
              </text>
              <text x={13} y={n.y + 32} fontSize="10.5" fill="var(--mute)" fontFamily="var(--f-mono)">
                {n.sub}
              </text>
              {t && (
                <text x={248} y={n.y + 17} fontSize="11" textAnchor="end" fill="var(--acc)" fontFamily="var(--f-mono)" fontWeight={600}>
                  {t}
                </text>
              )}
            </g>
          );
        })}
        <rect x={380} y={183} width={139} height={40} rx={20} fill="var(--ok)" />
        <text x={449.5} y={208} fontSize="13" fontWeight={600} textAnchor="middle" fill="var(--paper)">
          return the answer
        </text>
        <text x={449.5} y={244} fontSize="10.5" textAnchor="middle" fill="var(--mute)" fontFamily="var(--f-mono)">
          {path === "miss" ? "LLM called" : "no LLM call"}
        </text>
      </svg>
      <p className="mt-3 text-[13.5px] leading-snug text-mute">{NOTE[path]}</p>
    </div>
  );
}

/* ───────────── real excerpt of the NEON kernel ───────────── */
const NEON_SRC = `float32x4_t accumulator = vdupq_n_f32(0.0F);

// Main loop: consume whole 4-float blocks.
for (; index + 4 <= lhs.size(); index += 4) {
  // vld1q_f32 loads four consecutive floats from memory into a vector;
  // it imposes no alignment requirement.
  const float32x4_t lhs_values = vld1q_f32(lhs.data() + index);
  const float32x4_t rhs_values = vld1q_f32(rhs.data() + index);
  // vfmaq_f32(acc, a, b): lane-wise fused multiply-add, acc += a * b,
  // with a single rounding per lane.
  accumulator = vfmaq_f32(accumulator, lhs_values, rhs_values);
}

// vaddvq_f32 sums every lane of a vector and returns the scalar total.
float sum = vaddvq_f32(accumulator);

// Tail loop: handle the leftover elements when the dimension is not a
// multiple of the vector width (four).
for (; index < lhs.size(); ++index) {
  sum += lhs[index] * rhs[index];
}
return sum;`;

function tint(line: string) {
  const c = line.indexOf("//");
  const code = c >= 0 ? line.slice(0, c) : line;
  const comment = c >= 0 ? line.slice(c) : "";
  const parts = code.split(/(\b(?:for|const|float|return|float32x4_t)\b|\bv[a-z0-9_]+_f32\b)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^v[a-z0-9_]+_f32$/.test(p) ? (
          <span key={i} style={{ color: "var(--acc)" }}>{p}</span>
        ) : /^(for|const|float|return|float32x4_t)$/.test(p) ? (
          <span key={i} style={{ color: "var(--ok)" }}>{p}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
      {comment && <span className="text-mute">{comment}</span>}
    </>
  );
}

function Neon() {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5">
        <span className={label}>excerpt · aarch64 path · #if branches left out</span>
        <a
          href={`${LINKS.cache}/blob/main/src/math/dot_product_neon.cpp`}
          className="shrink-0 font-mono text-[11px] text-acc hover:underline"
        >
          full file ↗
        </a>
      </div>
      <pre
        className="overflow-x-auto px-5 py-4 font-mono text-[11.5px] leading-[1.7]"
        style={{ background: "var(--code)" }}
      >
        {NEON_SRC.split("\n").map((l, i) => (
          <div key={i} className="flex">
            <span className="mr-4 w-5 shrink-0 select-none text-right text-mute opacity-60">{i + 1}</span>
            <code className="whitespace-pre">{tint(l)}</code>
          </div>
        ))}
      </pre>
      <p className="px-5 py-3 text-[13.5px] leading-snug text-mute">
        Four floats per instruction, one fused multiply-add per step. I left the comments in because I wrote them
        for readers new to intrinsics.
      </p>
    </div>
  );
}

/* ───────────── benchmark readout ───────────── */
const BENCH = [
  { store: "10,000 × 768", scalar: 3277, simd: 1097, x: "2.99×", gib: "26.1" },
  { store: "100,000 × 768", scalar: 32714, simd: 10943, x: "2.99×", gib: "26.1" },
  { store: "10,000 × 1536", scalar: 7438, simd: 2740, x: "2.71×", gib: "20.9" },
  { store: "100,000 × 1024", scalar: 46691, simd: 16335, x: "2.86×", gib: "23.4" },
];

function Bench() {
  const us = (n: number) => n.toLocaleString("en-US") + " µs";
  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className={label}>100,000 vectors × 768 dimensions</p>
          <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight">
            10.9<span className="ml-1 text-[20px] text-mute">ms</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[26px] font-semibold leading-none tracking-tight text-acc">2.99×</p>
          <p className={`${label} mt-1`}>over the scalar loop</p>
        </div>
      </div>
      <div className="mt-5 grid gap-3.5">
        {BENCH.map((r, i) => (
          <div key={r.store}>
            <div className="flex justify-between font-mono text-[11px]">
              <span>{r.store}</span>
              <span className="text-mute">
                {r.x} · {r.gib} GiB/s
              </span>
            </div>
            <div className="mt-1.5 grid gap-1">
              {(
                [
                  ["scalar", r.scalar, "var(--line)"],
                  ["SIMD", r.simd, "var(--acc)"],
                ] as const
              ).map(([name, v, color]) => (
                <div key={name} className="flex items-center gap-2">
                  <span className="w-10 font-mono text-[10.5px] text-mute">{name}</span>
                  <div className="h-2.5 flex-1">
                    <div
                      className="ask-grow h-full rounded-sm"
                      style={{
                        width: `${(v / 46691) * 100}%`,
                        minWidth: 3,
                        background: color,
                        animationDelay: `${i * 90}ms`,
                      }}
                    />
                  </div>
                  <span className="w-[68px] text-right font-mono text-[10.5px]">{us(v)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13.5px] leading-snug text-mute">
        Median CPU time over 10 repetitions, Release build, NEON kernel, Apple Silicon MacBook Air. Both rows scan the
        same store with the same query; only the dot-product kernel changes.
      </p>
    </div>
  );
}

/* ───────────── what leaves the machine ───────────── */
function Leaves() {
  const stays = ["your prompts", "Claude's responses", "file contents", "tool output"];
  const goes = ["model", "ts", "input", "output", "cache_read", "cache_write_5m", "cache_write_1h", "speed", "is_subagent"];
  return (
    <div className="p-5 sm:p-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line p-4">
          <p className={label}>stays on your machine</p>
          <ul className="mt-3 grid gap-2 text-[14px]">
            {stays.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span className="h-px w-3 bg-bad" />
                <span className="line-through decoration-bad decoration-1">{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-ink p-4">
          <p className={label}>uploaded, per message</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {goes.map((s) => (
              <li key={s} className="rounded bg-chip px-1.5 py-0.5 font-mono text-[11.5px]">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <pre className="mt-3 overflow-x-auto rounded-xl px-4 py-3 font-mono text-[11.5px] leading-[1.7]" style={{ background: "var(--code)" }}>
        {`pub struct IngestEntry {
    pub model: String,
    pub ts: DateTime<Utc>,
    pub input: i64,
    pub output: i64,
    pub cache_read: i64,
    pub speed: String,
    pub is_subagent: bool,
    // ids and cache-write counts left out
}`}
      </pre>
      <p className="mt-3 text-[13.5px] leading-snug text-mute">
        Field names from the CLI&apos;s upload type. A session can carry a title, and the source comment on it reads
        &ldquo;never prompt text&rdquo;.
      </p>
    </div>
  );
}

/* ───────────── Tokyo → Pilani (an illustration, not a photo) ───────────── */
function TokyoMap() {
  // Equirectangular: x from longitude 60°E–150°E, y from latitude 45°N–15°N.
  const px = (lon: number) => ((lon - 60) / 90) * 520;
  const py = (lat: number) => ((45 - lat) / 30) * 220;
  const t = { x: px(139.69), y: py(35.68) };
  const p = { x: px(75.59), y: py(28.37) };
  const dots = [];
  for (let i = 0; i < 27; i++) for (let j = 0; j < 12; j++) dots.push([10 + i * 19.2, 8 + j * 18.5]);
  return (
    <div className="p-5 sm:p-6">
      <svg viewBox="0 0 520 220" className="w-full" role="img" aria-label="An arc from Tokyo to Pilani">
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1} fill="var(--line)" />
        ))}
        <path
          d={`M ${t.x} ${t.y} Q ${(t.x + p.x) / 2} ${-30} ${p.x} ${p.y}`}
          fill="none"
          stroke="var(--acc)"
          strokeWidth={2}
          className="ask-flow"
        />
        {[
          { ...t, name: "Tokyo", sub: "where I grew up", anchor: "end" as const, dx: -12 },
          { ...p, name: "Pilani", sub: "where I live now", anchor: "start" as const, dx: 12 },
        ].map((c) => (
          <g key={c.name}>
            <circle cx={c.x} cy={c.y} r={9} fill="var(--acc)" opacity={0.18} />
            <circle cx={c.x} cy={c.y} r={4} fill="var(--acc)" />
            <text x={c.x + c.dx} y={c.y + 30} textAnchor={c.anchor} fontSize="17" fontWeight={600} fill="var(--ink)">
              {c.name}
            </text>
            <text x={c.x + c.dx} y={c.y + 46} textAnchor={c.anchor} fontSize="11" fill="var(--mute)" fontFamily="var(--f-mono)">
              {c.sub}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-3 text-[13.5px] leading-snug text-mute">
        A drawing, not a photo. I only have one photo on this site so far, and it&apos;s the one in the corner.
      </p>
    </div>
  );
}
