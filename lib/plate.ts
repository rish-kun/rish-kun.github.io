/*
 * The plate is a 12 × 12 modular grid. Every diagram on the page is built
 * from the same pool of cells: keyed blocks (type blocks and rules that keep
 * their identity from state to state) and anonymous dots (vectors, matrix
 * rows, eval prompts, words of a transcript). Moving between states, each
 * cell travels from where it is to where the next diagram needs it.
 *
 * Units are grid modules: x, y, w, h in 0..12.
 */

export type Tone = "ink" | "red" | "blue" | "line" | "redline" | "tint" | "tint2" | "text";
export type Kind = "block" | "dot" | "rule";
export type Anim = "scan" | "cross" | "bump" | "evict" | "blink";

export type Spec = {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: Tone;
  kind: Kind;
  lbl?: string;
  sub?: string;
  big?: string;
  anim?: Anim;
  vars?: Record<string, string>;
};

type Keyed = Spec & { key: string };

export type PlateState = {
  id: string;
  fig: string;
  blocks: Keyed[];
  dots: Spec[];
};

type Opts = Partial<Pick<Spec, "lbl" | "sub" | "big" | "anim" | "vars">>;

const B = (key: string, x: number, y: number, w: number, h: number, tone: Tone, o: Opts = {}): Keyed => ({
  key, x, y, w, h, tone, kind: "block", ...o,
});
const R = (key: string, x: number, y: number, w: number, h: number, tone: Tone = "ink", o: Opts = {}): Keyed => ({
  key, x, y, w, h, tone, kind: "rule", ...o,
});
const D = (x: number, y: number, w: number, h: number, tone: Tone, o: Opts = {}): Spec => ({
  x, y, w, h, tone, kind: "dot", ...o,
});

/* deterministic pseudo-random, so server and client agree */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A vector drawn as bars of varying height, bottom-aligned. */
function vectorBars(x0: number, yBottom: number, n: number, step: number, maxH: number, seed: number, tone: Tone = "ink") {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const h = maxH * (0.25 + r() * 0.75);
    return D(x0 + i * step, yBottom - h, step, h, tone);
  });
}

/** Contiguous row-major store: a matrix of square cells. */
function matrix(x0: number, y0: number, cols: number, rows: number, size: number, toneFor: (r: number, c: number) => Tone) {
  const out: Spec[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(D(x0 + c * size, y0 + r * size, size, size, toneFor(r, c)));
  return out;
}

/** Lines of a transcript drawn as words; the last word of each line presses on the boundary. */
function words(x0: number, xEnd: number, y0: number, lines: number, seed: number, bumpDelay: number) {
  const r = rng(seed);
  const out: Spec[] = [];
  const lh = 0.36;
  for (let l = 0; l < lines; l++) {
    let x = x0;
    const y = y0 + l * lh;
    while (x < xEnd - 0.2) {
      let w = 0.35 + r() * 1.1;
      const last = x + w > xEnd - 0.55;
      if (last) w = xEnd - x;
      out.push(
        D(x, y, w, 0.24, "tint2", last ? { anim: "bump", vars: { "--ad": `${bumpDelay + l * 90}ms` } } : {}),
      );
      x += w + 0.14;
      if (last) break;
    }
  }
  return out;
}

const SCAN = (units: number) => ({ "--scan": `calc(${units} * 100cqh / 12)` });

/* ───────────────────────── semantic-cache ───────────────────────── */

const sc1: PlateState = {
  id: "sc-path",
  fig: "semantic-cache — lookup path",
  blocks: [
    B("a", 0, 0, 4, 2, "ink", { lbl: "prompt", sub: "“sort a list in Python”" }),
    B("b", 4, 0, 4, 2, "line", { lbl: "normalize", sub: "exact-match key" }),
    B("c", 8, 0, 4, 2, "line", { lbl: "exact index", sub: "hit → return · miss ↓" }),
    R("r1", 0, 2.3, 12, 0.03),
    B("d", 0, 2.6, 4, 1.6, "line", { lbl: "embed", sub: "768-d vector" }),
    R("r2", 0, 4.5, 12, 0.03),
    B("e", 0, 4.8, 4, 4.6, "line", {
      lbl: "flat scan",
      sub: "FlatVectorStore: one contiguous std::vector<float>, NEON / AVX2 kernels",
    }),
    R("scan", 4, 4.8, 8, 0.07, "red", { anim: "scan", vars: SCAN(4.43) }),
    R("r3", 0, 9.7, 12, 0.03),
    B("f", 0, 10, 4, 2, "ink", { lbl: "similarity ≥ τ", sub: "calibrated threshold" }),
    B("g", 4, 10, 4, 2, "red", { lbl: "hit", sub: "cached response, no LLM call" }),
    B("h", 8, 10, 4, 2, "line", { lbl: "miss", sub: "call the LLM, insert the answer" }),
  ],
  dots: [
    ...vectorBars(4.1, 4.2, 16, 0.49, 1.55, 7),
    ...matrix(4.1, 4.85, 16, 9, 0.49, (r) => (r === 5 ? "red" : "tint2")),
  ],
};

const sc2: PlateState = {
  id: "sc-scan",
  fig: "semantic-cache — flat SIMD scan",
  blocks: [
    B("a", 0, 0, 6, 3.2, "ink", { big: "10.9 ms", sub: "100,000 × 768-d vectors, Apple Silicon, NEON" }),
    B("g", 6, 0, 3, 3.2, "red", { big: "2.99×", sub: "over scalar" }),
    B("c", 9, 0, 3, 3.2, "line", { big: "26.3", sub: "GiB/s, flat from 1k to 100k vectors" }),
    R("r1", 0, 3.5, 12, 0.03),
    B("d", 0, 3.75, 3, 1.1, "text", { lbl: "query", sub: "768 floats" }),
    R("r2", 0, 5.1, 12, 0.03),
    B("e", 0, 5.4, 2.8, 6.6, "text", {
      lbl: "one allocation",
      sub: "row-major, contiguous floats; no per-entry heap objects",
    }),
    R("scan", 3, 5.4, 9, 0.07, "red", { anim: "scan", vars: SCAN(5.95) }),
  ],
  dots: [
    ...vectorBars(3, 4.85, 18, 0.5, 1.05, 7, "red"),
    ...matrix(3, 5.45, 18, 13, 0.5, () => "tint2"),
  ],
};

const sc3Entries = [1.4, 0.8, 2, 1, 0.6, 1.3, 1.7, 0.7, 1.1, 1.4];
const sc3: PlateState = {
  id: "sc-evict",
  fig: "semantic-cache — budget, eviction, snapshot",
  blocks: [
    B("d", 0, 0, 12, 0.8, "text", { lbl: "memory budget — accounted, deterministic" }),
    B("a", 0, 3.4, 6, 2.6, "ink", {
      lbl: "Greedy-Dual-Size",
      sub: "priority weighs generation latency and token count; the lowest goes first",
    }),
    B("c", 6, 3.4, 6, 2.6, "line", {
      lbl: "one transaction",
      sub: "entry store · exact index · vector index · priority heap",
    }),
    R("r1", 0, 6.3, 12, 0.03),
    B("e", 0, 6.55, 12, 0.8, "text", { lbl: "snapshot — versioned, little-endian" }),
    B("b", 0, 7.45, 3, 2.2, "line", { lbl: "write", sub: "temp file" }),
    B("f", 3, 7.45, 3, 2.2, "line", { lbl: "flush", sub: "+ sync" }),
    B("h", 6, 7.45, 3, 2.2, "line", { lbl: "rename", sub: "atomic" }),
    B("g", 9, 7.45, 3, 2.2, "red", { lbl: "CRC-32", sub: "checksummed" }),
    R("r2", 0, 9.95, 12, 0.03),
    B("k", 0, 10.25, 12, 1.75, "tint", {
      lbl: "corrupt or unreadable snapshot",
      sub: "left untouched, never overwritten",
    }),
  ],
  dots: (() => {
    let x = 0;
    return sc3Entries.map((w, i) => {
      const evict = i === 4 || i === 7;
      const d = D(x, 0.95, w, 2.1, evict ? "red" : i % 2 ? "tint2" : "ink", evict ? { anim: "evict" } : {});
      x += w;
      return d;
    });
  })(),
};

const calib = [9, 7, 8, 8, 9, 7, 8, 8, 9, 7, 8, 8, 9, 7, 8]; // 120
const held = [8, 6, 7, 7, 8, 6, 7, 7, 8, 6]; // 70
const sc4: PlateState = {
  id: "sc-eval",
  fig: "semantic-cache — replay eval",
  blocks: [
    B("a", 0, 0, 4, 3, "ink", { big: "190", sub: "labelled prompts" }),
    B("c", 4, 0, 4, 3, "line", { big: "25", sub: "clusters" }),
    B("g", 8, 0, 4, 3, "red", { big: "50", sub: "hard negatives" }),
    B("k", 0, 3.3, 12, 1.6, "tint", {
      lbl: "“sort a list in Python” ≠ “sort a list in C++”",
      sub: "a hard negative: close in embedding space, different answer",
    }),
    B("d", 0, 5.35, 7, 0.8, "text", { lbl: "calibration · 15 clusters" }),
    B("e", 7.45, 5.35, 4.55, 0.8, "text", { lbl: "held out · 10" }),
    R("r1", 7.18, 5.35, 0.05, 6.65),
  ],
  dots: [...calib, ...held].flatMap((n, c) => {
    const w = 12 / 25;
    const h = 0.62;
    return Array.from({ length: n }, (_, k) =>
      D(c * w, 12 - (k + 1) * h, w, h, k >= n - 2 ? "red" : "ink"),
    );
  }),
};

/* ───────────────────────── claude-tracker ───────────────────────── */

const CROSS = { "--cross": "calc(4.6 * 100cqw / 12)" };
const ct1: PlateState = {
  id: "ct-boundary",
  fig: "claude-tracker — the machine boundary",
  blocks: [
    R("r1", 5.93, 0, 0.14, 10.35),
    B("d", 0, 0, 5.8, 0.8, "text", { lbl: "your machine" }),
    B("e", 6.35, 0, 5.65, 0.8, "text", { lbl: "server" }),
    B("b", 0, 1, 5.8, 0.6, "text", { lbl: "prompts" }),
    B("f", 0, 3.3, 5.8, 0.6, "text", { lbl: "responses" }),
    B("h", 0, 5.6, 5.8, 0.6, "text", { lbl: "file contents" }),
    B("a", 0, 8.3, 5.8, 1.9, "ink", { lbl: "cctrack", sub: "Rust CLI, parses transcripts locally" }),
    B("c", 6.35, 1, 5.65, 1.8, "line", { lbl: "Go API", sub: "authenticated upload" }),
    B("k", 6.35, 3.05, 5.65, 1.8, "line", { lbl: "Neon Postgres", sub: "counts only" }),
    B("g", 6.35, 5.1, 5.65, 2.6, "blue", { lbl: "React dashboard", sub: "plan usage across the team" }),
    B("n1", 6.35, 8.3, 1.85, 0.9, "blue", { lbl: "tokens in", anim: "cross", vars: { ...CROSS, "--ad": "0ms" } }),
    B("n2", 8.25, 8.3, 1.85, 0.9, "blue", { lbl: "tokens out", anim: "cross", vars: { ...CROSS, "--ad": "120ms" } }),
    B("n3", 10.15, 8.3, 1.85, 0.9, "blue", { lbl: "model", anim: "cross", vars: { ...CROSS, "--ad": "240ms" } }),
    B("n4", 6.35, 9.3, 1.85, 0.9, "blue", { lbl: "speed", anim: "cross", vars: { ...CROSS, "--ad": "360ms" } }),
    B("n5", 8.25, 9.3, 1.85, 0.9, "blue", { lbl: "session", anim: "cross", vars: { ...CROSS, "--ad": "480ms" } }),
    B("m", 0, 10.6, 12, 1.4, "tint", {
      lbl: "only numbers cross the line",
      sub: "prompts, responses and file contents never leave the machine",
    }),
  ],
  dots: [
    ...words(0, 5.86, 1.7, 4, 3, 900),
    ...words(0, 5.86, 4.0, 4, 11, 1300),
    ...words(0, 5.86, 6.3, 4, 19, 1700),
  ],
};

const turn = (i: number) => B(`t${i + 1}`, i * 2.4, 6.75, 2.4, 1.5, "tint", { lbl: `turn ${i + 1}` });
const chip = (i: number) =>
  B(`n${i + 1}`, i * 2.4, 8.35, 2.4, 0.75, "blue", { lbl: "↑ usage" });
const ct2: PlateState = {
  id: "ct-gate",
  fig: "claude-tracker — sign-in and the plugin gate",
  blocks: [
    B("c", 0, 0, 6, 2.3, "line", { lbl: "Google OAuth", sub: "Workspace domains or allowlisted emails" }),
    B("k", 6, 0, 6, 2.3, "line", { lbl: "device keys", sub: "approved and revoked from the admin dashboard" }),
    R("r1", 0, 2.6, 12, 0.07),
    B("a", 0, 2.95, 4, 2.4, "ink", { lbl: "plugin hook", sub: "logged in?" }),
    B("g", 4, 2.95, 4, 2.4, "blue", { lbl: "yes", sub: "the session continues" }),
    B("m", 8, 2.95, 4, 2.4, "red", { lbl: "no", sub: "work is gated until login" }),
    B("d", 0, 5.75, 12, 0.8, "text", { lbl: "usage uploads after every turn" }),
    ...[0, 1, 2, 3, 4].map(turn),
    ...[0, 1, 2, 3, 4].map(chip),
    B("b", 0, 9.5, 6, 2.5, "line", { lbl: "CLIProxyAPI pools", sub: "shared accounts, locally or over Tailscale" }),
    B("e", 6, 9.5, 6, 2.5, "ink", { lbl: "instant revocation", sub: "a revoked token stops working at once" }),
  ],
  dots: [],
};

const targets = [
  ["macOS · arm64", "aarch64-apple-darwin"],
  ["macOS · x86-64", "x86_64-apple-darwin"],
  ["Linux · x86-64", "x86_64-unknown-linux-musl"],
  ["Linux · arm64", "aarch64-unknown-linux-musl"],
];
const ct3: PlateState = {
  id: "ct-ship",
  fig: "claude-tracker — CI and checksummed releases",
  blocks: [
    B("d", 0, 0, 12, 0.8, "text", { lbl: "CI on every push and pull request" }),
    B("c", 0, 0.9, 3, 2.5, "line", { lbl: "Go API", sub: "tests against Postgres 17" }),
    B("k", 3, 0.9, 3, 2.5, "line", { lbl: "Rust CLI", sub: "cargo test --locked" }),
    B("b", 6, 0.9, 3, 2.5, "line", { lbl: "dashboard", sub: "TypeScript, Vitest, Vite" }),
    B("f", 9, 0.9, 3, 2.5, "line", { lbl: "plugin", sub: "plugin tests" }),
    R("r1", 0, 3.75, 12, 0.03),
    B("e", 0, 4.0, 12, 0.8, "text", { lbl: "cli-v* release · 4 targets" }),
    ...targets.map(([l, s], i) => B(`t${i + 1}`, i * 3, 4.9, 3, 2.3, "ink", { lbl: l, sub: s })),
    ...targets.map((_, i) => B(`n${i + 1}`, i * 3, 7.3, 3, 0.75, "blue", { lbl: "SHA-256 ✓" })),
    B("m", 0, 8.5, 6, 3.5, "red", { lbl: "426 Upgrade Required", sub: "older CLIs hold usage locally until updated" }),
    B("a", 6, 8.5, 6, 3.5, "line", { lbl: "cctrack", sub: "one checksummed binary per target" }),
  ],
  dots: [],
};

export const STATES: PlateState[] = [sc1, sc2, sc3, sc4, ct1, ct2, ct3];

/* Slot allocation: a key owns one slot for the whole page; dots share a tail range. */
const keySlots = new Map<string, number>();
for (const s of STATES) for (const b of s.blocks) if (!keySlots.has(b.key)) keySlots.set(b.key, keySlots.size);
export const KEYED = keySlots.size;
export const POOL = KEYED + Math.max(...STATES.map((s) => s.dots.length));

export function layout(state: PlateState): (Spec | null)[] {
  const out: (Spec | null)[] = Array(POOL).fill(null);
  for (const b of state.blocks) out[keySlots.get(b.key)!] = b;
  state.dots.forEach((d, i) => (out[KEYED + i] = d));
  return out;
}

export const stateIndex = (id: string) => STATES.findIndex((s) => s.id === id);
