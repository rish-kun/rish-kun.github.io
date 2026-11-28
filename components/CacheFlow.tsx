"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DIM, dot, embed, normalize } from "@/lib/embed";
import { PRESETS, SEEDS } from "@/lib/cache-data";

const ROWS = SEEDS.length;
const SCAN_MS = 900;
const LEAD_MS = 260;

type Result = {
  key: string;
  exact: number;
  sims: Float32Array;
  best: number;
  query: Float32Array;
};

function triplet(cs: CSSStyleDeclaration, name: string): [number, number, number] {
  const p = cs.getPropertyValue(name).trim().split(/\s+/).map(Number);
  return p.length === 3 && p.every(Number.isFinite) ? (p as [number, number, number]) : [128, 128, 128];
}

export default function CacheFlow() {
  const [prompt, setPrompt] = useState(PRESETS[1].prompt);
  const [threshold, setThreshold] = useState(0.72);
  const [phase, setPhase] = useState(3);
  const [row, setRow] = useState(-1);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const store = useMemo(() => {
    const flat = new Float32Array(ROWS * DIM);
    SEEDS.forEach((s, i) => flat.set(embed(s), i * DIM));
    const keys = new Map(SEEDS.map((s, i) => [normalize(s), i]));
    return { flat, keys };
  }, []);

  const result = useMemo<Result>(() => {
    const key = normalize(prompt);
    const query = embed(prompt);
    const sims = new Float32Array(ROWS);
    let best = 0;
    for (let i = 0; i < ROWS; i++) {
      sims[i] = dot(store.flat, i, query);
      if (sims[i] > sims[best]) best = i;
    }
    return { key, exact: store.keys.get(key) ?? -1, sims, best, query };
  }, [prompt, store]);

  const live = useRef({ result, threshold, start: 0, progress: 1, raf: 0, visible: false });
  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const s = live.current;
    const changed = s.result !== result;
    s.result = result;
    s.threshold = threshold;
    if (changed) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || !s.visible) {
        s.progress = 1;
        setPhase(3);
      } else {
        s.start = performance.now();
        s.progress = 0;
        setPhase(0);
      }
    }
    drawRef.current();
  }, [result, threshold]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;
    const s = live.current;

    const paint = () => {
      const cs = getComputedStyle(wrap);
      const fg = triplet(cs, "--dot");
      const ac = triplet(cs, "--accent-rgb");
      const rule = cs.getPropertyValue("--line-2").trim();
      const W = canvas.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bar = W < 420 ? 64 : Math.min(190, W * 0.3);
      const gap = 14;
      const cell = Math.max(2, Math.floor((W - bar - gap) / DIM));
      const pitch = Math.max(5, Math.min(9, cell + 1));
      const H = ROWS * pitch;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.height = `${H}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const { result: r, threshold: th } = s;
      const skipped = r.exact >= 0;
      const head = skipped ? -1 : s.progress * ROWS;
      const gridW = cell * DIM;
      const barX = gridW + gap;
      const hit = !skipped && r.sims[r.best] >= th;

      for (let i = 0; i < ROWS; i++) {
        const y = i * pitch;
        const seen = skipped ? 0 : Math.max(0, Math.min(1, head - i));
        const active = seen > 0 && seen < 1;
        const isBest = !skipped && s.progress >= 1 && i === r.best;
        const base = skipped ? (i === r.exact ? 0.5 : 0.1) : 0.12 + 0.2 * seen + (active ? 0.5 : 0);
        const [cr, cg, cb] = isBest && hit ? ac : fg;
        for (let d = 0; d < DIM; d++) {
          const v = Math.abs(store.flat[i * DIM + d]);
          if (v < 0.02) continue;
          // After a row is scanned, the cells that agreed with the query stay brighter.
          const agree = seen >= 1 && store.flat[i * DIM + d] * r.query[d] > 0.004 ? 0.34 : 0;
          const a = Math.min(1, (base + agree + (isBest ? 0.2 : 0)) * Math.min(1, 0.3 + v * 2.6));
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${a})`;
          ctx.fillRect(d * cell, y, cell - 1, pitch - 1);
        }
        if (!skipped && seen > 0) {
          const w = Math.max(1, Math.max(0, r.sims[i]) * bar * Math.min(1, seen));
          const over = r.sims[i] >= th;
          const [br, bg, bb] = over ? ac : fg;
          ctx.fillStyle = `rgba(${br},${bg},${bb},${over ? 0.95 : isBest ? 0.75 : 0.34})`;
          ctx.fillRect(barX, y + (pitch - 1) / 2 - 1, w, 2);
        }
      }
      ctx.fillStyle = rule;
      ctx.fillRect(Math.round(barX + th * bar), 0, 1, H);
      ctx.fillRect(barX, 0, 1, H);
    };

    const tick = (now: number) => {
      s.raf = 0;
      const t = now - s.start;
      const r = s.result;
      if (s.progress < 1) {
        if (r.exact >= 0) {
          s.progress = t >= LEAD_MS ? 1 : 0;
          if (s.progress === 1) setPhase(3);
        } else {
          const x = Math.max(0, Math.min(1, (t - LEAD_MS) / SCAN_MS));
          s.progress = 1 - Math.pow(1 - x, 2.2);
          if (t > LEAD_MS) setPhase((p) => (p < 1 ? 1 : p));
          if (x >= 1) {
            s.progress = 1;
            setPhase(3);
          }
        }
      }
      paint();
      if (s.progress < 1 && s.visible) s.raf = requestAnimationFrame(tick);
    };
    const draw = () => {
      if (!s.raf) s.raf = requestAnimationFrame(tick);
    };
    drawRef.current = draw;

    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      if (!s.visible && s.progress < 1) s.progress = 1;
      draw();
    });
    io.observe(wrap);
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", draw);
    return () => {
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      scheme.removeEventListener("change", draw);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      drawRef.current = () => {};
    };
  }, [store]);

  const done = phase >= 3;
  const exact = result.exact >= 0;
  const score = result.sims[result.best];
  const hit = exact || score >= threshold;
  const preset = PRESETS.find((p) => p.prompt === prompt);
  const wrong = done && preset && (preset.expect === "hit") !== hit;
  const shown = row >= 0 ? row : exact ? result.exact : result.best;

  return (
    <div ref={wrapRef} className="flow" data-done={done} data-exact={exact}>
      <div className="flow-ask">
        <label htmlFor="flow-prompt" className="label">
          Incoming prompt
        </label>
        <textarea
          id="flow-prompt"
          className="flow-input"
          rows={1}
          value={prompt}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setPrompt(e.target.value.replace(/\n/g, " "))}
        />
        <div className="flow-presets" role="group" aria-label="Prompts from the eval set">
          {PRESETS.map((p) => (
            <button
              key={p.kind}
              type="button"
              className="chip"
              aria-pressed={p.prompt === prompt}
              onClick={() => setPrompt(p.prompt)}
            >
              {p.kind}
            </button>
          ))}
        </div>
      </div>

      <div className="flow-steps">
        <section className="flow-step" data-lit>
          <h4>
            <span className="num">01</span> Exact index
          </h4>
          <p className="flow-key num">{result.key || "…"}</p>
          <p className="flow-note">
            {exact
              ? "Normalised key found. The scan never runs."
              : "Case and whitespace folded. No such key, so fall through to the vectors."}
          </p>
        </section>

        <section className="flow-step flow-scan" data-lit={!exact}>
          <h4>
            <span className="num">02</span> Flat scan
            <span className="flow-dim num">
              {ROWS} × {DIM} floats, one block
            </span>
          </h4>
          <canvas
            ref={canvasRef}
            className="flow-canvas"
            role="img"
            aria-label={`A grid of ${ROWS} stored vectors, scanned row by row. Bars show each row's cosine similarity to the prompt against the threshold.`}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const i = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
              setRow(i >= 0 && i < ROWS ? i : -1);
            }}
            onPointerLeave={() => setRow(-1)}
          />
          <p className="flow-row">
            <span className="num">row {String(shown).padStart(2, "0")}</span>
            <span className="flow-row-text">{SEEDS[shown]}</span>
            <span className="num">{exact ? "—" : result.sims[shown].toFixed(3)}</span>
          </p>
        </section>

        <section className="flow-step" data-lit={done}>
          <h4>
            <span className="num">03</span> Decision
          </h4>
          <p className="flow-verdict" data-hit={hit} aria-live="polite">
            {done ? (hit ? "Hit" : "Miss") : "…"}
          </p>
          <p className="flow-note">
            {!done
              ? "Scanning."
              : exact
                ? "Served from the exact index."
                : hit
                  ? `cos ${score.toFixed(3)} ≥ ${threshold.toFixed(2)}. Served the cached answer.`
                  : `cos ${score.toFixed(3)} < ${threshold.toFixed(2)}. Forwarded to the model, then stored.`}
          </p>
          {wrong && (
            <p className="flow-wrong">
              {hit
                ? "Wrong answer served: this is a different question."
                : "A real paraphrase, missed."}
            </p>
          )}
          <label className="flow-threshold">
            <span className="label">Threshold</span>
            <input
              type="range"
              min={0.4}
              max={0.95}
              step={0.01}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
            />
            <span className="num">{threshold.toFixed(2)}</span>
          </label>
        </section>
      </div>

      <p className="flow-foot">
        This runs in your browser on a toy 64-dimension hashed embedding, warmed with the 25 seed
        prompts from my eval set. The real cache scans 768-dimension model embeddings with NEON and
        AVX2 kernels. Try the hard negative, then move the threshold: no setting saves a weak
        embedding, which is why the eval set carries 50 of them.
      </p>
    </div>
  );
}
