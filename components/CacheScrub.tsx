"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One request through semantic-cache, scrubbed by scroll (or by the rail).
 * The numbers are the measured ones: 100,000 × 768-d vectors, 10.9 ms with
 * NEON on Apple Silicon, 2.99× the scalar loop. The dot field is a picture of
 * the store, not a trace of a real run.
 */

const VECTORS = 100_000;
const SCAN_MS = 10.943;
const SPEEDUP = 2.99;

// chapter boundaries on the 0..1 scrub
const C1 = 0.16;
const C2 = 0.6;
const C3 = 0.8;
const SCAN_FROM = 0.19;
const SCAN_TO = 0.56;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const hash = (i: number, seed: number) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// where the near neighbours sit in the field (fractions of the grid)
const NEIGHBOURS: [number, number][] = [
  [0.8, 0.2],
  [0.14, 0.3],
  [0.62, 0.86],
  [0.28, 0.78],
  [0.9, 0.64],
  [0.42, 0.1],
];

const CHAPTERS = [
  {
    tag: "Exact match",
    title: "First, the cheap question.",
    body: "I normalise the prompt and look it up in an exact-match index. If it is a repeat, the answer comes back before any vector maths happens.",
  },
  {
    tag: "SIMD scan",
    title: "Then compare it with everything.",
    body: "Every cached embedding lives in one contiguous, row-major array instead of a heap allocation per entry, and NEON or AVX2 kernels take the dot products. That layout is why a flat scan is fast enough to skip an index.",
  },
  {
    tag: "Near miss",
    title: "The closest answer can still be wrong.",
    body: "Two prompts can sit almost on top of each other and want different answers. So I built an offline replay harness: 190 labelled prompts in 25 clusters, 50 of them hard negatives like this pair, split 15/10 for calibrating the threshold and testing it held out.",
  },
  {
    tag: "Evict and persist",
    title: "Keep what was expensive. Survive a restart.",
    body: "The cache holds a fixed, accounted memory budget. Greedy-Dual-Size eviction weighs each entry by how long it took to generate and how many tokens it cost. Warm state goes to a versioned, CRC-32 checksummed snapshot: temp file, flush and sync, atomic rename. A corrupt snapshot is left untouched, never overwritten.",
  },
];

export default function CacheScrub() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const query = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const footL = useRef<HTMLSpanElement>(null);
  const footR = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const msOut = useRef<HTMLSpanElement>(null);
  const vecOut = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState(0);
  const [pairOn, setPairOn] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    let ink = "12 13 15";
    let accent = "207 52 21";
    let surface = "255 255 255";
    let font = "monospace";
    let W = 0;
    let H = 0;
    let target = 0;
    let shown = -1;
    let raf = 0;
    let lastChapter = -1;
    let lastPair = false;

    const readTheme = () => {
      const cs = getComputedStyle(cv);
      ink = cs.getPropertyValue("--ink-rgb").trim() || ink;
      accent = cs.getPropertyValue("--accent-rgb").trim() || accent;
      surface = cs.getPropertyValue("--surface-rgb").trim() || surface;
      font = cs.fontFamily || font;
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (p: number) => {
      if (W < 10 || H < 10) return;
      ctx.clearRect(0, 0, W, H);

      const pitch = W < 420 ? 5 : 6;
      const dot = W < 420 ? 2 : 3;
      const pad = W < 420 ? 14 : 22;
      const cols = Math.floor((W - pad * 2) / pitch);
      const rows = Math.floor((H - pad * 2) / pitch);
      const n = cols * rows;
      if (n <= 0) return;
      const x0 = Math.round((W - cols * pitch + (pitch - dot)) / 2);
      const y0 = Math.round((H - rows * pitch + (pitch - dot)) / 2);

      const intro = span(p, 0, C1);
      const scan = span(p, SCAN_FROM, SCAN_TO);
      const near = span(p, C2, C3);
      const evict = span(p, C3 + 0.01, C3 + 0.1);
      const snap = span(p, C3 + 0.11, 0.985);

      const front = scan * n;
      const trail = cols * 2.2;
      const dim = 1 - 0.55 * near;
      const sweepCol = snap * cols;

      const neighbours = NEIGHBOURS.map(([fx, fy]) => Math.floor(fy * (rows - 1)) * cols + Math.floor(fx * (cols - 1)));
      const fresh = Math.floor(0.42 * (rows - 1)) * cols + Math.floor(0.34 * (cols - 1));

      // field
      ctx.fillStyle = `rgb(${ink})`;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let a = 0.07 + 0.06 * intro;
          if (i < front) {
            const sim = Math.pow(hash(i, 1), 3);
            a = (0.2 + 0.6 * sim) * dim;
            const d = front - i;
            if (scan < 1 && d < trail) a = a + (1 - a) * Math.pow(1 - d / trail, 2);
            if (evict > 0) {
              const h = hash(i, 2);
              if (h < 0.16) a *= 1 - span(evict, (h / 0.16) * 0.6, (h / 0.16) * 0.6 + 0.4);
            }
            if (snap > 0 && c < sweepCol && a > 0.02) a = 0.5;
          }
          if (a < 0.015) continue;
          ctx.globalAlpha = Math.round(a * 40) / 40;
          ctx.fillRect(x0 + c * pitch, y0 + r * pitch, dot, dot);
        }
      }
      ctx.globalAlpha = 1;

      const cell = (i: number) => ({
        x: x0 + (i % cols) * pitch + dot / 2,
        y: y0 + Math.floor(i / cols) * pitch + dot / 2,
      });

      // near neighbours found by the scan
      const accentOut = 1 - span(p, C3, C3 + 0.04);
      if (accentOut > 0) {
        neighbours.forEach((i, k) => {
          if (i >= front) return;
          const { x, y } = cell(i);
          const pop = clamp((front - i) / (cols * 3));
          const keep = k === 0 ? 1 : 1 - 0.75 * near;
          ctx.globalAlpha = pop * keep * accentOut;
          ctx.fillStyle = `rgb(${accent})`;
          ctx.beginPath();
          ctx.arc(x, y, dot * 0.5 + 1.6 * pop, 0, Math.PI * 2);
          ctx.fill();
          if (k === 0 && near > 0) {
            ctx.globalAlpha = near * accentOut;
            ctx.strokeStyle = `rgb(${accent})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, y, 6 + 8 * near, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
        ctx.globalAlpha = 1;
      }

      // scan fronts: NEON, and where the scalar loop would be at the same instant
      if (scan > 0 && scan < 1) {
        const mark = (idx: number, text: string, color: string, alpha: number) => {
          const row = Math.min(rows - 1, Math.floor(idx / cols));
          const y = y0 + row * pitch + dot + (pitch - dot) / 2;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.fillRect(x0, Math.round(y) + 0.5 - 0.5, cols * pitch - (pitch - dot), 1);
          ctx.font = `500 11px ${font}`;
          const w = ctx.measureText(text).width + 12;
          const lx = x0 + cols * pitch - (pitch - dot) - w;
          const ly = Math.round(y) + 4;
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgb(${surface})`;
          ctx.fillRect(lx - 2, ly, w + 2, 18);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.textBaseline = "middle";
          ctx.fillText(text, lx + 6, ly + 9.5);
          ctx.globalAlpha = 1;
        };
        const edge = Math.min(1, scan * 12, (1 - scan) * 12);
        mark(front / SPEEDUP, "scalar loop", `rgb(${ink})`, 0.45 * edge);
        mark(front, "NEON", `rgb(${accent})`, edge);
      }

      // the new entry, stored after the miss
      if (evict > 0) {
        const { x, y } = cell(fresh);
        ctx.fillStyle = `rgb(${accent})`;
        ctx.strokeStyle = `rgb(${accent})`;
        ctx.globalAlpha = clamp(evict * 2);
        ctx.beginPath();
        ctx.arc(x, y, dot * 0.5 + 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = clamp(evict * 2) * (1 - snap);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, 6 + 10 * evict, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // snapshot sweep
      if (snap > 0 && snap < 1) {
        ctx.fillStyle = `rgb(${accent})`;
        ctx.fillRect(Math.round(x0 + sweepCol * pitch) - 1, y0 - 6, 1, rows * pitch + 10);
      }

      // text around the canvas
      const ch = p < C1 ? 0 : p < C2 ? 1 : p < C3 ? 2 : 3;
      if (ch !== lastChapter) {
        lastChapter = ch;
        setChapter(ch);
      }
      const pair = near > 0.12 && near < 1 && p < C3;
      if (pair !== lastPair) {
        lastPair = pair;
        setPairOn(pair);
      }

      const ms = scan * SCAN_MS;
      const narrow = W < 420;
      if (query.current) query.current.textContent = intro < 0.45 ? "“  Sort a list in C++ ”" : "sort a list in c++";
      if (status.current) {
        status.current.textContent =
          ch === 0
            ? intro < 0.45
              ? "normalising"
              : "exact index: miss"
            : ch === 1
              ? scan <= 0
                ? "embedding the prompt"
                : scan < 1
                  ? `scanning ${fmt(scan * VECTORS)}${narrow ? "" : ` / ${fmt(VECTORS)}`}`
                  : "scan complete"
              : ch === 2
                ? narrow
                  ? "near miss: no hit"
                  : "nearest is a different question: miss"
                : evict < 1
                  ? "stored, evicting by GDS"
                  : snap < 1
                    ? "writing snapshot"
                    : "snapshot verified";
      }
      if (footL.current) footL.current.textContent = `1 dot ≈ ${Math.max(1, Math.round(VECTORS / n))} vectors${narrow ? "" : " × 768 floats"}`;
      if (footR.current) {
        footR.current.textContent =
          ch === 3
            ? snap <= 0
              ? "memory budget held"
              : snap < 0.4
                ? "temp file"
                : snap < 0.8
                  ? "temp file → flush + sync"
                  : narrow
                    ? "flush + sync → rename"
                    : "temp file → flush + sync → rename"
            : scan > 0
              ? `NEON ${ms.toFixed(2)} ms · scalar ${narrow ? "" : "at "}${Math.round((scan / SPEEDUP) * 100)}%`
              : "contiguous, row-major";
      }
      if (msOut.current) msOut.current.textContent = ms.toFixed(1);
      if (vecOut.current) vecOut.current.textContent = fmt(scan * VECTORS);
      if (knob.current) knob.current.style.left = `${p * 100}%`;
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      if (range.current && document.activeElement !== range.current) range.current.value = String(Math.round(p * 1000));
    };

    const tick = () => {
      raf = 0;
      const next = reduce.matches || shown < 0 ? target : shown + (target - shown) * 0.16;
      shown = Math.abs(next - target) < 0.0004 ? target : next;
      draw(shown);
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const measure = () => {
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      target = travel > 0 ? clamp(-r.top / travel) : 0;
      if (target !== shown) schedule();
    };
    const redraw = () => {
      readTheme();
      resize();
      shown = -1;
      measure();
      schedule();
    };

    redraw();
    const ro = new ResizeObserver(redraw);
    ro.observe(cv);
    window.addEventListener("scroll", measure, { passive: true });
    scheme.addEventListener("change", redraw);
    document.fonts?.ready.then(redraw).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", measure);
      scheme.removeEventListener("change", redraw);
    };
  }, []);

  const seek = (v: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (v / 1000) * travel, behavior: "instant" });
  };

  return (
    <div className="scrub" ref={root}>
      <div className="scrub-sticky wrap">
        <div className="scrub-grid">
          <div className="scrub-copy">
            {CHAPTERS.map((c, i) => (
              <div key={c.tag} className="chapter" data-on={i === chapter} data-past={i < chapter}>
                <span className="label">
                  <b>{i + 1}</b> / {CHAPTERS.length} · {c.tag}
                </span>
                <h3 className="chapter-title">{c.title}</h3>
                <p className="body">{c.body}</p>
                {i === 1 && (
                  <div className="figures">
                    <div className="figure">
                      <span className="n mono">
                        <span ref={vecOut}>0</span>
                      </span>
                      <span className="label">vectors compared</span>
                    </div>
                    <div className="figure">
                      <span className="n mono">
                        <span ref={msOut}>0.0</span> ms
                      </span>
                      <span className="label">of 10.9 ms, NEON</span>
                    </div>
                    <div className="figure">
                      <span className="n mono">2.99×</span>
                      <span className="label">the scalar loop</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="stage" aria-hidden>
            <div className="stage-bar label">
              <span className="q">
                <i>prompt </i>
                <span ref={query}>sort a list in c++</span>
              </span>
              <span className="stage-status" ref={status}>
                exact index: miss
              </span>
            </div>
            <div className="stage-canvas">
              <canvas ref={canvas} className="mono" />
              <div className="pair label" data-on={pairOn}>
                <div className="pair-row">
                  <span>sort a list in C++</span>
                  <em>asked</em>
                </div>
                <div className="pair-row">
                  <span>sort a list in Python</span>
                  <em>cached</em>
                </div>
                <div className="pair-verdict">Close in embedding space. Must not hit.</div>
              </div>
            </div>
            <div className="stage-foot label">
              <span ref={footL}>1 dot ≈ vectors × 768 floats</span>
              <span ref={footR}>contiguous, row-major</span>
            </div>
          </div>
        </div>

        <div className="rail">
          <span className="label">
            <b>{CHAPTERS[chapter].tag}</b>
          </span>
          <div className="rail-track">
            <span className="rail-fill" ref={fill} style={{ transform: "scaleX(0)" }} />
            {[C1, C2, C3].map((t) => (
              <span key={t} className="rail-tick" style={{ left: `${t * 100}%` }} />
            ))}
            <input
              ref={range}
              type="range"
              min={0}
              max={1000}
              defaultValue={0}
              aria-label="Scrub through one request"
              aria-valuetext={CHAPTERS[chapter].tag}
              onInput={(e) => seek(Number((e.target as HTMLInputElement).value))}
            />
            <span className="rail-knob" ref={knob} />
          </div>
          <span className="label hide-s">Scroll or drag</span>
        </div>
      </div>
    </div>
  );
}
