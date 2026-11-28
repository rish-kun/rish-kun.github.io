"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dataset from "@/lib/llmcache-dataset.json";
import type { Env } from "@/lib/env";
import { DIM, dot, embed, hash01, normalize } from "./embed";

type Entry = { prompt: string; cluster: string; x: number; y: number; cx?: number; cy?: number; user?: boolean };
type Held = { prompt: string; role: string };
type Verdict = {
  kind: "exact" | "semantic" | "miss";
  query: string;
  normalized: string;
  best: number;
  bestIdx: number;
  match: string;
  role: string | null;
  threshold: number;
  scanned: number;
  micros: number;
};
type Run = {
  t0: number;
  exact: boolean;
  sims: Float32Array;
  prefixBest: Int32Array;
  n: number;
  qx: number;
  qy: number;
  verdict: Verdict;
};

const ROWS = dataset as [string, string, string][];
const REGIONS: Record<string, { x: number; y: number; label: string }> = {
  py: { x: 0.19, y: 0.27, label: "python" },
  cpp: { x: 0.5, y: 0.2, label: "c++" },
  web: { x: 0.81, y: 0.29, label: "web" },
  tool: { x: 0.31, y: 0.68, label: "tools" },
  gen: { x: 0.69, y: 0.68, label: "general" },
};

// Phase boundaries of the replay, in ms. The scan is slowed down a lot so you can watch it.
const T = { norm: 420, exact: 950, embed: 1600, scan: 2900 };
const SCALAR_END = T.embed + (T.scan - T.embed) * 2.99;
const PHASES = ["normalize", "exact", "embed", "scan", "verdict"] as const;

/** The cache starts warm: every seed, two of each cluster's three paraphrases, and the unrelated prompts. */
function seed() {
  const entries: Entry[] = [];
  const held: Held[] = [];
  const clusters: string[] = [];
  const seen: Record<string, number> = {};
  for (const [cluster, role, prompt] of ROWS) {
    if (cluster !== "unrelated" && !clusters.includes(cluster)) clusters.push(cluster);
    const keep =
      role === "seed" || role === "unrelated" || (role === "paraphrase" && (seen[cluster] = (seen[cluster] ?? 0) + 1) <= 2);
    if (!keep) {
      held.push({ prompt, role });
      continue;
    }
    let x: number;
    let y: number;
    let cx: number | undefined;
    let cy: number | undefined;
    if (cluster === "unrelated") {
      x = 0.06 + hash01(prompt, "x") * 0.88;
      y = 0.42 + hash01(prompt, "y") * 0.12;
    } else {
      const region = REGIONS[cluster.split("-")[0]];
      const k = clusters.filter((c) => c.split("-")[0] === cluster.split("-")[0]).indexOf(cluster);
      const a = (k / 5) * Math.PI * 2 + 0.6;
      const r = 0.018 + hash01(prompt, "r") * 0.03;
      const t = hash01(prompt, "t") * Math.PI * 2;
      cx = region.x + Math.cos(a) * 0.085;
      cy = region.y + Math.sin(a) * 0.125;
      x = cx + Math.cos(t) * r;
      y = cy + Math.sin(t) * r * 1.5;
    }
    entries.push({ prompt, cluster, x, y, cx, cy });
  }
  return { entries, held };
}

const SUGGEST: { kind: string; prompt: string }[] = [
  { kind: "paraphrase", prompt: "I need to order the items in a Python list, how do I do that?" },
  { kind: "exact repeat", prompt: "how do i sort a list in  python?" },
  { kind: "hard negative", prompt: "How do I use std::shared_ptr in C++?" },
  { kind: "hard negative", prompt: "How do I sort a list in C++?" },
  { kind: "new", prompt: "What is a mutex in C++?" },
  { kind: "then repeat it", prompt: "what   IS a MUTEX in c++?" },
];

export default function CacheDemo({ env }: { env: Env | null }) {
  const initial = useMemo(seed, []);
  const entries = useRef<Entry[]>(initial.entries.slice());
  const store = useRef<Float32Array>(new Float32Array(512 * DIM));
  const exactIndex = useRef<Map<string, number>>(new Map());
  const run = useRef<Run | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const thresholdRef = useRef(0.78);

  const [threshold, setThreshold] = useState(0.78);
  const [draft, setDraft] = useState(SUGGEST[0].prompt);
  const [phase, setPhase] = useState(-1);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [vec, setVec] = useState<number[] | null>(null);
  const [tally, setTally] = useState({ saved: 0, called: 0, wrong: 0 });
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [size, setSize] = useState(initial.entries.length);

  // Fill the store once: one contiguous block, row-major, like FlatVectorStore.
  useMemo(() => {
    initial.entries.forEach((e, i) => {
      store.current.set(embed(e.prompt), i * DIM);
      exactIndex.current.set(normalize(e.prompt), i);
    });
  }, [initial]);

  // The eval sweep, live: best similarity for each held-out prompt against the warm cache.
  const sweep = useMemo(() => {
    const out: { role: string; best: number }[] = [];
    for (const h of initial.held) {
      if (h.role === "exact") continue;
      const q = embed(h.prompt);
      let best = -1;
      for (let i = 0; i < initial.entries.length; i++) best = Math.max(best, dot(store.current, i, q));
      out.push({ role: h.role, best });
    }
    return out;
  }, [initial]);
  const caught = sweep.filter((s) => s.role === "paraphrase" && s.best >= threshold).length;
  const wrong = sweep.filter((s) => s.role === "hard_negative" && s.best >= threshold).length;
  const roleOf = useMemo(() => new Map(ROWS.map(([, role, prompt]) => [normalize(prompt), role])), []);

  /* ── drawing ── */
  const draw = useCallback(() => {
    const cv = canvas.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    const ctx = cv.getContext("2d")!;
    const css = getComputedStyle(cv);
    const c = (name: string) => css.getPropertyValue(name).trim();
    const col = { dot: c("--dot"), ink: c("--ink"), mute: c("--mute"), hit: c("--hit"), scan: c("--scan"), bad: c("--bad"), line: c("--line") };
    const mono = c("--f-mono") || "monospace";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const STRIP = 52;
    const fh = H - STRIP;
    const px = (x: number) => 14 + x * (W - 28);
    const py = (y: number) => 10 + y * (fh - 20);
    const r = run.current;
    const now = r ? performance.now() - r.t0 : 0;
    const th = thresholdRef.current;
    const list = entries.current;
    const n = r ? r.n : list.length;
    const scanP = r && !r.exact ? Math.min(1, Math.max(0, (now - T.embed) / (T.scan - T.embed))) : 0;
    const scalarP = r && !r.exact ? Math.min(1, Math.max(0, (now - T.embed) / (SCALAR_END - T.embed))) : 0;
    const head = Math.floor(scanP * n);

    // region labels
    ctx.font = `10.5px ${mono}`;
    ctx.fillStyle = col.mute;
    ctx.globalAlpha = 0.7;
    ctx.textAlign = "center";
    for (const k in REGIONS) ctx.fillText(REGIONS[k].label, px(REGIONS[k].x), py(REGIONS[k].y) + 3);
    ctx.globalAlpha = 1;

    // each cluster drawn as a small constellation around its centre
    ctx.strokeStyle = col.dot;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    for (const e of list) {
      if (e.cx === undefined) continue;
      ctx.moveTo(px(e.cx), py(e.cy!));
      ctx.lineTo(px(e.x), py(e.y));
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // best-so-far line
    if (r && !r.exact && head > 0 && now >= T.embed) {
      const b = list[r.prefixBest[Math.min(head, n) - 1]];
      const done = now >= T.scan;
      const hit = r.verdict.kind === "semantic";
      ctx.strokeStyle = done ? (hit ? col.hit : col.bad) : col.scan;
      ctx.lineWidth = done ? 1.6 : 1;
      ctx.setLineDash(done && !hit ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(px(r.qx), py(r.qy));
      ctx.lineTo(px(b.x), py(b.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (r && r.exact && now >= T.norm) {
      const b = list[r.verdict.bestIdx];
      ctx.strokeStyle = col.hit;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px(b.x), py(b.y), 11 + Math.max(0, 1 - (now - T.norm) / 500) * 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // points
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const x = px(e.x);
      const y = py(e.y);
      let rad = e.user ? 3.8 : 2.9;
      let color = col.dot;
      let alpha = 1;
      if (r && !r.exact && i < head && i < r.n) {
        const s = r.sims[i];
        if (s >= th) {
          color = col.hit;
          alpha = 1;
          rad += 1.6;
        } else {
          color = col.scan;
          alpha = 0.45 + Math.max(0, s) * 0.55;
          rad += Math.max(0, s) * 1.8;
        }
        const fresh = head - i;
        if (fresh < 5 && scanP < 1) {
          ctx.strokeStyle = col.scan;
          ctx.globalAlpha = 1 - fresh / 5;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, rad + 4 + fresh, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      if (e.user) {
        ctx.strokeStyle = col.ink;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, rad + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // the query point appears once it has a vector
    if (r && !r.exact && now >= T.exact) {
      const grow = Math.min(1, (now - T.exact) / 350);
      const x = px(r.qx);
      const y = py(r.qy);
      ctx.fillStyle = col.ink;
      ctx.beginPath();
      ctx.arc(x, y, 5 * grow, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col.ink;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(x, y, 5 + 9 * grow, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.font = `600 10.5px ${mono}`;
      ctx.textAlign = x > W * 0.7 ? "right" : "left";
      ctx.fillText("your prompt", x + (x > W * 0.7 ? -18 : 18), y + 4);
    }

    // memory strip: the store as one contiguous block, scanned by two kernels
    const sx = 14;
    const sw = W - 28;
    const lanes: [string, number, number][] = [
      ["NEON", fh + 6, scanP],
      ["scalar", fh + 30, scalarP],
    ];
    for (const [name, y, p] of lanes) {
      ctx.fillStyle = col.line;
      ctx.fillRect(sx, y + 12, sw, 8);
      const upto = Math.floor(p * n);
      const cw = sw / n;
      for (let i = 0; i < upto && r; i++) {
        const s = Math.max(0, r.sims[i]);
        ctx.fillStyle = s >= th ? col.hit : col.scan;
        ctx.globalAlpha = s >= th ? 1 : 0.2 + s * 0.8;
        ctx.fillRect(sx + i * cw, y + 12, Math.max(1, cw - 0.5), 8);
      }
      ctx.globalAlpha = 1;
      if (p > 0 && p < 1) {
        ctx.fillStyle = col.ink;
        ctx.fillRect(sx + p * sw - 1, y + 9, 2, 14);
      }
      ctx.font = `10px ${mono}`;
      ctx.textAlign = "left";
      ctx.fillStyle = col.mute;
      ctx.fillText(name, sx, y + 8);
      ctx.textAlign = "right";
      ctx.fillText(
        name === "NEON" ? "real scan, 100,000 × 768: 10.9 ms" : "32.7 ms",
        sx + sw,
        y + 8,
      );
    }

    if (r && now < SCALAR_END + 100) raf.current = requestAnimationFrame(draw);
  }, []);

  const kick = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(draw);
  }, [draw]);

  useEffect(() => {
    thresholdRef.current = threshold;
    kick();
  }, [threshold, kick]);

  useEffect(() => {
    kick();
    const ro = new ResizeObserver(kick);
    if (canvas.current) ro.observe(canvas.current);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", kick);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", kick);
      cancelAnimationFrame(raf.current);
    };
  }, [kick, env]);

  /* ── one lookup: computed for real up front, then replayed slowly ── */
  const submit = useCallback(
    (prompt: string, instant: boolean) => {
      const query = prompt.trim();
      if (!query) return;
      timers.current.forEach(clearTimeout);
      timers.current = [];
      const list = entries.current;
      const n = list.length;
      const normalized = normalize(query);
      const hitIdx = exactIndex.current.get(normalized);
      const q = embed(query);
      const sims = new Float32Array(n);
      const prefixBest = new Int32Array(n);
      const reps = 200;
      const t = performance.now();
      for (let k = 0; k < reps; k++) for (let i = 0; i < n; i++) sims[i] = dot(store.current, i, q);
      const micros = ((performance.now() - t) / reps) * 1000;
      let bi = 0;
      for (let i = 0; i < n; i++) {
        if (sims[i] > sims[bi]) bi = i;
        prefixBest[i] = bi;
      }
      // Illustrative 2-D placement: near its closest neighbours, or out on its own if it has none.
      const top = Array.from(sims.keys())
        .sort((a, b) => sims[b] - sims[a])
        .slice(0, 3);
      let qx = 0.5 + (hash01(query, "qx") - 0.5) * 0.2;
      let qy = 0.46 + (hash01(query, "qy") - 0.5) * 0.1;
      if (sims[bi] >= 0.5) {
        let wsum = 0;
        let x = 0;
        let y = 0;
        for (const i of top) {
          const w = Math.pow(Math.max(sims[i], 0), 4);
          wsum += w;
          x += list[i].x * w;
          y += list[i].y * w;
        }
        const pull = Math.min(1, (sims[bi] - 0.35) / 0.5);
        qx = qx + (x / wsum - qx) * pull + (1 - sims[bi]) * 0.09;
        qy = qy + (y / wsum - qy) * pull - (1 - sims[bi]) * 0.11;
      }
      const th = thresholdRef.current;
      const exact = hitIdx !== undefined;
      const kind: Verdict["kind"] = exact ? "exact" : sims[bi] >= th ? "semantic" : "miss";
      const v: Verdict = {
        kind,
        query,
        normalized,
        best: exact ? 1 : sims[bi],
        bestIdx: exact ? hitIdx! : bi,
        match: list[exact ? hitIdx! : bi].prompt,
        role: roleOf.get(normalized) ?? null,
        threshold: th,
        scanned: n,
        micros,
      };
      run.current = { t0: instant ? performance.now() - 1e6 : performance.now(), exact, sims, prefixBest, n, qx, qy, verdict: v };

      const finish = () => {
        setPhase(4);
        setVerdict(v);
        setTally((s) => ({
          saved: s.saved + (kind === "miss" ? 0 : 1),
          called: s.called + (kind === "miss" ? 1 : 0),
          wrong: s.wrong + (kind === "semantic" && v.role === "hard_negative" ? 1 : 0),
        }));
        if (kind === "miss") {
          // A miss is stored, so asking again is an exact hit.
          const i = entries.current.length;
          store.current.set(q, i * DIM);
          exactIndex.current.set(normalized, i);
          entries.current.push({ prompt: query, cluster: "user", x: qx, y: qy, user: true });
          setSize(i + 1);
        }
        kick();
      };
      setVerdict(null);
      setVec(null);
      if (instant) {
        setVec(exact ? null : Array.from(q));
        finish();
        return;
      }
      setPhase(0);
      const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
      at(T.norm, () => setPhase(1));
      if (exact) {
        at(T.exact, finish);
      } else {
        at(T.exact, () => {
          setPhase(2);
          setVec(Array.from(q));
        });
        at(T.embed, () => setPhase(3));
        at(T.scan, finish);
      }
      kick();
    },
    [kick, roleOf],
  );

  // First load runs one lookup on its own, so the page is already moving when you arrive.
  const booted = useRef(false);
  useEffect(() => {
    if (!env || booted.current) return;
    booted.current = true;
    const id = setTimeout(() => submit(SUGGEST[0].prompt, env.still), env.still ? 0 : 500);
    return () => clearTimeout(id);
  }, [env, submit]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cv = canvas.current!;
    const b = cv.getBoundingClientRect();
    const fh = b.height - 52;
    let best: Entry | null = null;
    let bd = 14 * 14;
    for (const en of entries.current) {
      const dx = 14 + en.x * (b.width - 28) - (e.clientX - b.left);
      const dy = 10 + en.y * (fh - 20) - (e.clientY - b.top);
      if (dx * dx + dy * dy < bd) {
        bd = dx * dx + dy * dy;
        best = en;
      }
    }
    setTip(best ? { x: 14 + best.x * (b.width - 28), y: 10 + best.y * (fh - 20), text: best.prompt } : null);
  };

  const running = phase >= 0 && phase < 4;
  const falseHit = verdict?.kind === "semantic" && verdict.role === "hard_negative";
  const missedPara = verdict?.kind === "miss" && verdict.role === "paraphrase";

  return (
    <div className="grid gap-3.5 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-0">
      {/* ── narration and controls ── */}
      <div className="flex flex-col max-lg:contents">
        <div className="order-1">
        <p className="font-mono text-[11.5px] text-mute">Hi, I&apos;m Rishit. I build backends, infrastructure and AI agents.</p>
        <h1 className="mt-2 text-[clamp(34px,4.6vw,52px)] font-semibold leading-[1.02] tracking-[-0.035em]">
          This is my semantic cache. <span className="text-acc">Try to fool it.</span>
        </h1>
        <p className="mt-3 max-w-[46ch] text-[15.5px] leading-[1.45] sm:mt-4 sm:text-[16.5px] sm:leading-[1.5]">
          It sits in front of an LLM and tries to answer without calling it. Type a prompt: I check for an exact
          match, embed it, then scan every stored vector for a near neighbour. Each dot is a real prompt from my eval
          set.
        </p>
        </div>

        <form
          className="order-2 lg:mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft, !!env?.still);
          }}
        >
          <div className="flex items-center gap-2 rounded-xl border border-line bg-panel p-1.5 pl-3 focus-within:border-acc">
            <span className="font-mono text-[13px] text-acc">&gt;</span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Prompt to look up in the cache"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent py-2 font-mono text-[14px] outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-acc px-3.5 py-2 text-[13.5px] font-semibold text-acc-ink transition-transform hover:-translate-y-px"
            >
              Look up
            </button>
          </div>
        </form>
        <div className="order-4 grid grid-cols-2 gap-1.5 lg:mt-2.5">
          {SUGGEST.map((s) => (
            <button
              key={s.prompt}
              onClick={() => {
                setDraft(s.prompt);
                submit(s.prompt, !!env?.still);
              }}
              title={s.prompt}
              className="min-w-0 rounded-md border border-line px-2 py-1 text-left font-mono text-[11px] leading-snug transition-colors hover:border-acc"
            >
              <span className="block text-[10px] text-mute">{s.kind}</span>
              <span className="block truncate">{s.prompt}</span>
            </button>
          ))}
        </div>

        <div className="order-5 rounded-xl border border-line bg-panel p-4 lg:mt-4">
          <label className="flex items-center justify-between font-mono text-[11.5px]">
            <span className="text-mute">similarity threshold</span>
            <span className="text-[15px] font-semibold text-acc">{threshold.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0.5}
            max={0.95}
            step={0.01}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="try-range mt-3 w-full"
            aria-label="Similarity threshold"
          />
          <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-[11px]">
            <div>
              <p className="text-[20px] font-semibold leading-none">
                {caught}
                <span className="text-[12px] text-mute"> / 25</span>
              </p>
              <p className="mt-1 text-mute">held-out paraphrases caught</p>
            </div>
            <div>
              <p className={`text-[20px] font-semibold leading-none ${wrong ? "text-bad" : "text-ok"}`}>
                {wrong}
                <span className="text-[12px] text-mute"> / 50</span>
              </p>
              <p className="mt-1 text-mute">hard negatives served a wrong answer</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-snug text-mute">
            Drag it. You can&apos;t get the right number to zero without losing the left one. That trade is why I built
            the eval harness before quoting any hit rate.
          </p>
        </div>
      </div>

      {/* ── the field ── */}
      <div className="order-3 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line" style={{ background: "var(--field)" }}>
        <ol className="flex border-b border-line font-mono text-[10.5px] sm:text-[11.5px]">
          {PHASES.map((p, i) => {
            const skipped = verdict?.kind === "exact" && (i === 2 || i === 3);
            const state = phase > i || (phase === 4 && i === 4) ? "done" : phase === i ? "live" : "wait";
            return (
              <li
                key={p}
                className={`min-w-0 flex-1 border-r border-line px-1.5 py-2 last:border-r-0 sm:px-3 ${
                  state === "wait" || skipped ? "text-mute" : ""
                } ${skipped ? "line-through" : ""}`}
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      state === "live" ? "try-blink bg-[var(--scan)]" : state === "done" && !skipped ? "bg-acc" : "bg-line"
                    }`}
                  />
                  <span className="truncate">{p === "normalize" ? <><span className="sm:hidden">fold</span><span className="hidden sm:inline">normalize</span></> : p}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div className="relative lg:min-h-[440px] lg:flex-1">
          <canvas
            ref={canvas}
            onMouseMove={onMove}
            onMouseLeave={() => setTip(null)}
            className="block h-[320px] w-full sm:h-[440px] lg:absolute lg:inset-0 lg:h-full"
            aria-label={`A field of ${size} cached prompts`}
          />
          {tip && (
            <div
              className="pointer-events-none absolute z-10 max-w-[240px] -translate-x-1/2 rounded-md bg-ink px-2 py-1 font-mono text-[10.5px] leading-snug text-paper"
              style={{ left: `clamp(120px, ${tip.x}px, calc(100% - 120px))`, top: tip.y + 12 }}
            >
              {tip.text}
            </div>
          )}
          <p className="pointer-events-none absolute right-3 top-2 font-mono text-[10.5px] text-mute">
            {size} vectors<span className="hidden sm:inline"> · one contiguous block</span>
          </p>
          {vec && phase >= 2 && (
            <div className="try-in pointer-events-none absolute left-3 top-2 flex h-6 items-center gap-[1px]" aria-hidden>
              {vec.map((v, i) => (
                <span
                  key={i}
                  className="w-[2px]"
                  style={{ height: `${Math.min(22, Math.abs(v) * 60 + 1)}px`, background: v >= 0 ? "var(--scan)" : "var(--mute)" }}
                />
              ))}
              <span className="ml-2 font-mono text-[10px] text-mute">64-d</span>
            </div>
          )}
        </div>

        {/* verdict */}
        <div className="min-h-[124px] border-t border-line bg-panel p-4" aria-live="polite">
          {!verdict ? (
            <p className="font-mono text-[12px] text-mute">
              {running ? (
                <>
                  {["folding case and whitespace", "looking up the normalized prompt", "embedding", "scanning every row, in order"][phase]}
                  <span className="try-blink">_</span>
                </>
              ) : (
                "waiting for a prompt"
              )}
            </p>
          ) : (
            <div key={verdict.query + verdict.kind} className="try-in">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[12px] font-semibold"
                  style={{
                    background: verdict.kind === "miss" ? "var(--bad)" : "var(--hit)",
                    color: "var(--paper)",
                  }}
                >
                  {verdict.kind === "exact" ? "EXACT HIT" : verdict.kind === "semantic" ? "SEMANTIC HIT" : "MISS"}
                </span>
                <span className="font-mono text-[12px]">
                  {verdict.kind === "exact"
                    ? "0.00 ms · nothing embedded, nothing scanned"
                    : `best ${verdict.best.toFixed(2)} ${verdict.kind === "semantic" ? "≥" : "<"} ${verdict.threshold.toFixed(2)} · ${verdict.scanned} rows scanned${verdict.micros > 0 ? ` in ${verdict.micros.toFixed(1)} µs here` : ""}`}
                </span>
              </div>
              <p className="mt-2 text-[14.5px] leading-snug">
                {verdict.kind === "exact" && (
                  <>
                    Normalized to <code className="font-mono text-[13px]">{verdict.normalized}</code>, which is already in the
                    index. No LLM call.
                  </>
                )}
                {verdict.kind === "semantic" && (
                  <>
                    I&apos;d serve the answer cached for <q>{verdict.match}</q> and skip the LLM.
                  </>
                )}
                {verdict.kind === "miss" && (
                  <>
                    Nearest was <q>{verdict.match}</q>, not close enough. The real cache calls the LLM here (37 seconds in
                    my README&apos;s sample run) and stores the answer. I&apos;ve stored yours: ask it again.
                  </>
                )}
              </p>
              {falseHit && (
                <p className="mt-1.5 text-[13.5px] leading-snug text-bad">
                  You fooled it. That prompt is a hard negative from my eval set: it shares the words but needs a
                  different answer. Raise the threshold and watch what it costs.
                </p>
              )}
              {missedPara && (
                <p className="mt-1.5 text-[13.5px] leading-snug text-mute">
                  That one was a paraphrase of something cached, and I missed it. Lower the threshold and it hits, along
                  with a few wrong answers.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-2 font-mono text-[10.5px] text-mute">
          <span>
            this visit: {tally.saved} LLM calls saved · {tally.called} made · {tally.wrong} wrong answers served
          </span>
          <span>toy 64-d embedding and a JavaScript loop, replayed slowly</span>
        </div>
      </div>
    </div>
  );
}
