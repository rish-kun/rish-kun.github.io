"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fmt, monthLabel, type Month } from "@/lib/timeline";
import { useReducedMotion, useTimeline } from "@/lib/useTimeline";

/* ------------------------------------------------------------------ *
 * 一筆 — every month of commits, written as a single brush stroke.
 * Width is how much I built that month; thin months dry out into
 * broken bristle marks (kasure), the way a brush does when it runs
 * out of ink. Drawn once to an offscreen canvas, then revealed.
 * ------------------------------------------------------------------ */

function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function noise1(seed: number) {
  const r = rng(seed);
  const p = new Float32Array(1024);
  for (let i = 0; i < p.length; i++) p[i] = r();
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = p[i & 1023];
    const b = p[(i + 1) & 1023];
    return a + (b - a) * f * f * (3 - 2 * f);
  };
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

type Geometry = {
  W: number;
  H: number;
  padL: number;
  step: number;
  maxW: number;
  /** per-sample arrays, one sample per CSS px starting at x0 */
  x0: number;
  yc: Float32Array;
  top: Float32Array;
  bot: Float32Array;
  w: Float32Array;
  dry: Float32Array;
  /** sample index where the end press begins */
  capK: number;
  xOf: (i: number) => number;
  ycAt: (x: number) => number;
  topAt: (x: number) => number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function buildGeometry(months: Month[], W: number, H: number): Geometry {
  const N = months.length;
  const padL = Math.max(10, W * 0.012);
  const maxW = Math.min(H * 0.5, Math.max(42, W * 0.09));
  const capLen = maxW * 0.36;
  const padR = capLen + 10;
  const step = (W - padL - padR) / N;
  const xOf = (i: number) => padL + (i + 0.5) * step;
  const cmax = Math.max(1, ...months.map((m) => m.total));
  const minW = 1.4;
  const wm = months.map((m) =>
    m.total > 0 ? minW + (maxW - minW) * Math.pow(m.total / cmax, 0.42) : 0,
  );

  const xStart = padL;
  const xEnd = xOf(N - 1) + step * 0.5;
  const x0 = Math.floor(xStart);
  const len = Math.ceil(xEnd + capLen) - x0 + 1;
  const yc = new Float32Array(len);
  const w = new Float32Array(len);
  const raw = new Float32Array(len);
  const dry = new Float32Array(len);
  const top = new Float32Array(len);
  const bot = new Float32Array(len);
  const wob = noise1(7);
  const sigma = step * 0.45;
  const ghost = Math.max(0.9, maxW * 0.012);
  // a horizontal stroke rises slightly to the right (右上がり)
  const base = (x: number) =>
    H * 0.62 - ((x - xStart) / W) * H * 0.12 + (wob(x * 0.005) - 0.5) * H * 0.025;

  let wEnd = 0;
  for (let k = 0; k < len; k++) {
    const x = x0 + k;
    let width: number;
    let y = base(x);
    if (x <= xEnd) {
      // gaussian-weighted interpolation between month centres
      const c = (x - padL) / step - 0.5;
      const lo = Math.max(0, Math.floor(c - 3));
      const hi = Math.min(N - 1, Math.ceil(c + 3));
      let sw = 0;
      let s = 0;
      for (let i = lo; i <= hi; i++) {
        const d = (x - xOf(i)) / sigma;
        const gk = Math.exp(-0.5 * d * d);
        sw += gk;
        s += gk * wm[i];
      }
      width = sw > 0 ? s / sw : 0;
      // the entry (起筆): a blunt press that settles into the stroke
      width *= 0.55 + 0.45 * smooth(xStart, xStart + 12, x);
      wEnd = width;
    } else {
      // 収筆: press, then lift — rounded, sinking a little to the lower right
      const t = (x - xEnd) / capLen;
      width = wEnd * Math.sqrt(clamp01(1 - t * t));
      y += wEnd * 0.07 * t;
    }
    raw[k] = width;
    w[k] = Math.max(width, ghost);
    yc[k] = y;
  }

  const eh = noise1(31);
  const el = noise1(57);
  const bh = noise1(83);
  const bl = noise1(97);
  for (let k = 0; k < len; k++) {
    const x = x0 + k;
    // where the stroke narrows the brush is lifting and running dry
    const a = raw[Math.max(0, k - 3)];
    const b = raw[Math.min(len - 1, k + 3)];
    const lift = clamp01((a - b) / 6 / (maxW * 0.018));
    const thin = Math.pow(clamp01(1 - raw[k] / (0.22 * maxW)), 1.2);
    // the end press is a pool of ink, not a dry lift
    const pool = x > xEnd ? 1 - smooth(xEnd + capLen * 0.55, xEnd + capLen, x) * 0.6 : 0;
    dry[k] = clamp01(thin + 0.42 * lift * (1 - thin)) * (1 - pool);
    const rough = Math.min(2.4, 0.5 + w[k] * 0.02);
    top[k] = yc[k] - w[k] * 0.42 * (1 + (el(x * 0.045) - 0.5) * 0.07) - (eh(x * 0.42) - 0.5) * rough;
    bot[k] = yc[k] + w[k] * 0.58 * (1 + (bl(x * 0.035) - 0.5) * 0.09) + (bh(x * 0.38) - 0.5) * rough * 1.2;
  }

  const idx = (x: number) => Math.min(len - 1, Math.max(0, Math.round(x - x0)));
  return {
    W,
    H,
    padL,
    step,
    maxW,
    x0,
    yc,
    top,
    bot,
    w,
    dry,
    capK: Math.min(len - 1, Math.max(0, Math.floor(xEnd) - x0)),
    xOf,
    ycAt: (x) => yc[idx(x)],
    topAt: (x) => top[idx(x)],
  };
}

function paint(ctx: CanvasRenderingContext2D, g: Geometry, ink: string, dark: boolean) {
  const { yc, top, bot, dry, x0, maxW, capK } = g;
  const len = yc.length;
  ctx.clearRect(0, 0, g.W, g.H);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  const core = (k: number) => Math.pow(1 - dry[k], 0.7);

  // body polygon: thin, dry stretches get no solid core
  const body = (scale: number) => {
    ctx.beginPath();
    for (let k = 0; k < len; k++) {
      const b = core(k) * scale;
      ctx.lineTo(x0 + k, yc[k] + (top[k] - yc[k]) * b);
    }
    for (let k = len - 1; k >= 0; k--) {
      const b = core(k) * scale;
      ctx.lineTo(x0 + k, yc[k] + (bot[k] - yc[k]) * b);
    }
    ctx.closePath();
    ctx.fill();
  };
  // bristles keep their spacing through the end press instead of fanning
  // to a point; the outline clip rounds them off
  const yAt = (k: number, u: number, b: number) => {
    const j = Math.min(k, capK);
    return yc[k] + (u < 0 ? (yc[j] - top[j]) * u : (bot[j] - yc[j]) * u) * b;
  };
  const outline = new Path2D();
  for (let k = 0; k < len; k++) outline.lineTo(x0 + k, top[k]);
  for (let k = len - 1; k >= 0; k--) outline.lineTo(x0 + k, bot[k]);
  outline.closePath();

  // nijimi: ink feathering into the paper
  ctx.save();
  ctx.filter = `blur(${Math.max(1.2, maxW * 0.016)}px)`;
  ctx.globalAlpha = dark ? 0.14 : 0.18;
  body(1.03);
  ctx.restore();

  ctx.globalAlpha = dark ? 0.84 : 0.9;
  body(1);

  const r = rng(1984);

  ctx.save();
  ctx.clip(outline);

  // kasure: paper shows through in streaks where the brush runs dry
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "butt";
  const M = Math.round(Math.min(120, Math.max(36, maxW * 0.9)));
  for (let s = 0; s < M; s++) {
    const u = (s / (M - 1)) * 2 - 1 + (r() - 0.5) * (1.6 / M);
    const edge = Math.abs(u) > 0.9 ? 0.05 : 0;
    const n = noise1(300 + s);
    const freq = 0.012 + r() * 0.03;
    const off = r() * 500;
    ctx.lineWidth = Math.max(0.45, maxW / 170) * (0.5 + r() * 1.5);
    ctx.globalAlpha = 0.45 + r() * 0.55;
    ctx.beginPath();
    let down = false;
    for (let k = 0; k < len; k++) {
      const p = 0.035 + dry[k] * 0.8 + edge;
      const on = n(k * freq + off) < p;
      const y = yAt(k, u, core(k) * 0.98);
      if (on) {
        if (!down) ctx.moveTo(x0 + k, y);
        else ctx.lineTo(x0 + k, y);
      }
      down = on;
    }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";

  // bristles: fibre texture in the body, broken dry marks where it thins
  const K = Math.round(Math.min(140, Math.max(44, maxW * 1.05)));
  const lwBase = Math.max(0.5, maxW / 130);
  ctx.lineCap = "round";
  for (let b = 0; b < K; b++) {
    const u = (b / (K - 1)) * 2 - 1 + (r() - 0.5) * (2 / K);
    const edge = Math.max(0, Math.abs(u) - 0.7) * 1.6;
    const n = noise1(100 + b);
    const freq = 0.03 + r() * 0.05;
    const off = r() * 400;
    const jit = noise1(900 + b);
    ctx.lineWidth = lwBase * (0.4 + r() * 1.1);
    ctx.globalAlpha = (dark ? 0.12 : 0.14) + r() * 0.38;
    ctx.beginPath();
    let down = false;
    for (let k = 0; k < len; k++) {
      const t = dry[k] * 0.84 + edge + 0.1;
      const on = n(k * freq + off) > t;
      const y = yAt(k, u, 1 + (jit(k * 0.02) - 0.5) * 0.06);
      if (on) {
        if (!down) ctx.moveTo(x0 + k, y);
        else ctx.lineTo(x0 + k, y);
      }
      down = on;
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

const easeBrush = (t: number) =>
  // slow press, quick travel through the quiet years, slow into the final press
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type Note = { key: string; text: string; align?: "left" | "right" };
const NOTES: Note[] = [
  { key: "2020-08", text: "School in Tokyo — Django, Discord bots" },
  { key: "2024-09", text: "BITS Pilani, Rajasthan" },
  { key: "2026-10", text: "The busiest month", align: "right" },
];

export default function InkStroke() {
  const { data } = useTimeline();
  const months = data.months;
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offRef = useRef<HTMLCanvasElement | null>(null);
  const geoRef = useRef<Geometry | null>(null);
  const revealedRef = useRef(false);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);

  const total = useMemo(() => months.reduce((s, m) => s + m.total, 0), [months]);
  const busiest = useMemo(
    () => months.reduce((bi, m, i) => (m.total > months[bi].total ? i : bi), 0),
    [months],
  );

  const blit = useCallback((progress: number) => {
    const c = canvasRef.current;
    const off = offRef.current;
    const g = geoRef.current;
    if (!c || !off || !g) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = c.width / g.W;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(off, 0, 0);
    if (progress < 1) {
      const head = (g.x0 + (g.W - g.x0) * progress) * dpr;
      const feather = 56 * dpr;
      const grad = ctx.createLinearGradient(head - feather, 0, head, 0);
      grad.addColorStop(0, "rgba(0,0,0,1)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = "source-over";
    }
  }, []);

  // (re)build geometry + offscreen raster on size, theme or data change
  useEffect(() => {
    const wrap = wrapRef.current;
    const c = canvasRef.current;
    if (!wrap || !c) return;
    let raf = 0;
    let timer = 0;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const render = () => {
      const W = Math.round(wrap.clientWidth);
      if (W < 10) return;
      const H = Math.round(Math.min(220, Math.max(88, W * 0.165)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const g = buildGeometry(months, W, H);
      geoRef.current = g;
      setGeo(g);
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.style.height = `${H}px`;
      const off = offRef.current ?? document.createElement("canvas");
      off.width = c.width;
      off.height = c.height;
      offRef.current = off;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink-stroke").trim() || "#1a1916";
      paint(octx, g, ink, mq.matches);

      if (revealedRef.current || reduced) {
        revealedRef.current = true;
        blit(1);
        setDrawn(true);
        return;
      }
      // first draw: write the stroke
      revealedRef.current = true;
      const start = performance.now() + 350;
      const dur = 2600;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / dur));
        blit(easeBrush(t));
        if (t < 1) raf = requestAnimationFrame(tick);
        else setDrawn(true);
      };
      blit(0);
      raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        cancelAnimationFrame(raf);
        render();
      }, 120);
    };

    render();
    const ro = new ResizeObserver(() => {
      if (geoRef.current && Math.round(wrap.clientWidth) === geoRef.current.W) return;
      schedule();
    });
    ro.observe(wrap);
    mq.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro.disconnect();
      mq.removeEventListener("change", schedule);
    };
  }, [months, reduced, blit]);

  const pick = (clientX: number) => {
    const g = geoRef.current;
    const wrap = wrapRef.current;
    if (!g || !wrap) return;
    const x = clientX - wrap.getBoundingClientRect().left;
    const i = Math.round((x - g.padL) / g.step - 0.5);
    setActive(Math.min(months.length - 1, Math.max(0, i)));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const cur = active ?? busiest;
    let next = cur;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = cur + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = cur - 1;
    else if (e.key === "PageUp") next = cur + 12;
    else if (e.key === "PageDown") next = cur - 12;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = months.length - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else return;
    e.preventDefault();
    setActive(Math.min(months.length - 1, Math.max(0, next)));
  };

  const m = active != null ? months[active] : null;
  const years = useMemo(() => {
    const out: { y: string; i: number }[] = [];
    months.forEach((mm, i) => {
      const [y, mo] = mm.key.split("-");
      if (mo === "01" || i === 0) out.push({ y, i });
    });
    // drop the partial first year's label when January follows too closely
    if (geo && out.length > 1 && (out[1].i - out[0].i) * geo.step < 40) out.shift();
    return out;
  }, [months, geo]);

  return (
    <figure className="ink">
      <div
        ref={wrapRef}
        className="ink-surface"
        role="slider"
        tabIndex={0}
        aria-label="Commits per month since 2020, drawn as one brush stroke"
        aria-valuemin={0}
        aria-valuemax={months.length - 1}
        aria-valuenow={active ?? busiest}
        aria-valuetext={
          m
            ? `${monthLabel(m.key)}: ${fmt(m.total)} commits`
            : `${monthLabel(months[busiest].key)}: ${fmt(months[busiest].total)} commits, the busiest month`
        }
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        <canvas ref={canvasRef} className="ink-canvas" aria-hidden />
        {geo && (
          <div className={`ink-notes${drawn ? " is-drawn" : ""}`} aria-hidden>
            {NOTES.map((n) => {
              const i = months.findIndex((mm) => mm.key === n.key);
              if (i < 0) return null;
              const x = geo.xOf(i);
              const top = geo.topAt(x);
              return (
                <div
                  key={n.key}
                  className={`ink-note ink-note--${n.align ?? "left"}`}
                  style={{ left: x, height: Math.max(14, top - 6) }}
                >
                  <span>{n.text}</span>
                </div>
              );
            })}
          </div>
        )}
        {geo && m && active != null && (
          <div className="ink-cursor" aria-hidden style={{ left: geo.xOf(active) }}>
            <span className="ink-dot" style={{ top: geo.ycAt(geo.xOf(active)) }} />
          </div>
        )}
      </div>
      {geo && (
        <div className="ink-years" aria-hidden>
          {years.map(({ y, i }) => (
            <span key={y} style={{ left: geo.xOf(i) - geo.step / 2 }}>
              {y}
            </span>
          ))}
        </div>
      )}
      <figcaption className="ink-caption">
        {m ? (
          <>
            <span className="ink-cap-head ink-cap-head--reading">
              <span className="num">{fmt(m.total)}</span>&nbsp;commits ·{" "}
              {monthLabel(m.key)}
            </span>
            <span className="ink-cap-body">
              {m.groups.length
                ? m.groups
                    .slice(0, 3)
                    .map((g) => `${g.label} ${fmt(g.commits)}`)
                    .join("  ·  ")
                : "Nothing that month. The brush skims the paper."}
            </span>
          </>
        ) : (
          <>
            <span className="ink-cap-head">
              <span className="jp" lang="ja">一筆</span>
              <span className="ink-cap-gloss">one stroke</span>
            </span>
            <span className="ink-cap-body">
              Every commit since {monthLabel(months[0].key)} —{" "}
              <span className="num">{fmt(total)}</span> of them — as a single
              brush stroke. Its width is how much I built that month. Hover, drag
              or use the arrow keys to read it.
            </span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
