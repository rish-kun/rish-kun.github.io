"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildField,
  fallbackTimeline,
  fmt,
  monthLabel,
  parseTimeline,
  TIMELINE_URL,
  type Timeline,
} from "@/lib/timeline";

const AXIS = 30;

type Layout = {
  W: number;
  H: number;
  wide: boolean;
  plotW: number;
  top: number;
  pitch: number;
  labelH: number;
  axisY: number;
};

function measure(W: number, lanes: number): Layout {
  const wide = W >= 720;
  const labelH = wide ? 0 : 16;
  const top = wide ? 10 : 2;
  const pitch = wide ? 27 : 38;
  const H = top + lanes * pitch + AXIS;
  return { W, H, wide, plotW: wide ? W - 204 : W, top, pitch, labelH, axisY: H - AXIS };
}

const laneCenter = (L: Layout, l: number) =>
  L.top + l * L.pitch + L.labelH + (L.pitch - L.labelH) / 2;

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function triplet(style: CSSStyleDeclaration, name: string): [number, number, number] {
  const parts = style.getPropertyValue(name).trim().split(/\s+/).map(Number);
  return parts.length === 3 && parts.every(Number.isFinite)
    ? (parts as [number, number, number])
    : [128, 128, 128];
}

export default function CommitField() {
  const [timeline, setTimeline] = useState<Timeline>(fallbackTimeline);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pinned, setPinned] = useState<boolean | null>(null);
  const [probe, setProbe] = useState<{ month: number; lane: number } | null>(null);
  const [lane, setLane] = useState(-1);
  const [ready, setReady] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bloomRef = useRef<HTMLCanvasElement>(null);

  const wide = width === 0 || width >= 720;
  const model = useMemo(() => buildField(timeline, wide ? 13 : 10), [timeline, wide]);
  const layout = useMemo(() => measure(width || 1120, model.lanes.length), [width, model]);
  const resolved = pinned ?? (hover || scrolled);

  // Everything the frame loop reads lives in one ref, so the loop never restarts.
  const live = useRef({
    model,
    layout,
    target: 0,
    p: 0,
    lane: -1,
    month: -1,
    dim: new Float32Array(32).fill(1),
    hot: new Float32Array(32),
    visible: false,
    reduced: false,
    raf: 0,
    last: 0,
    time: 0,
  });
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    const s = live.current;
    s.model = model;
    s.layout = layout;
    s.target = resolved ? 1 : 0;
    s.lane = resolved ? lane : -1;
    s.month = resolved && probe ? probe.month : -1;
    kickRef.current();
  }, [model, layout, resolved, lane, probe]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(TIMELINE_URL, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((raw) => {
        const parsed = parseTimeline(raw);
        if (parsed) setTimeline(parsed);
      })
      .catch(() => {
        /* The bundled snapshot is already on screen. */
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onScroll = () => {
      const top = stage.getBoundingClientRect().top;
      const view = document.documentElement.clientHeight || window.innerHeight;
      setScrolled(top < view * 0.36);
    };
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
      onScroll();
    });
    ro.observe(stage);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const bloom = bloomRef.current;
    const stage = stageRef.current;
    if (!canvas || !bloom || !stage || width === 0) return;
    const ctx = canvas.getContext("2d");
    const bctx = bloom.getContext("2d");
    if (!ctx || !bctx) return;
    const s = live.current;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    s.reduced = motion.matches;

    let dot: [number, number, number] = [255, 255, 255];
    let accent: [number, number, number] = [255, 180, 100];
    let ink = "rgba(128,128,128,.6)";
    let rule = "rgba(128,128,128,.2)";
    let alpha = 0.6;
    let blend: GlobalCompositeOperation = "lighter";
    let font = "ui-monospace, monospace";
    let glow = true;
    const readTheme = () => {
      const cs = getComputedStyle(stage);
      dot = triplet(cs, "--dot");
      accent = triplet(cs, "--accent-rgb");
      ink = cs.getPropertyValue("--fg-3").trim() || ink;
      rule = cs.getPropertyValue("--line-2").trim() || rule;
      alpha = Number(cs.getPropertyValue("--dot-alpha")) || 0.6;
      glow = cs.getPropertyValue("--bloom").trim() !== "0";
      blend = glow ? "lighter" : "source-over";
      font = cs.getPropertyValue("--font-mono").trim() || font;
    };
    readTheme();

    let dpr = 1;
    let sized = "";
    const resize = () => {
      const L = s.layout;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const key = `${L.W}x${L.H}@${dpr}`;
      if (key === sized) return;
      sized = key;
      canvas.width = Math.round(L.W * dpr);
      canvas.height = Math.round(L.H * dpr);
      bloom.width = Math.max(1, Math.round(L.W / 3));
      bloom.height = Math.max(1, Math.round(L.H / 3));
    };

    const frame = (now: number) => {
      s.raf = 0;
      resize();
      const { model: md, layout: L } = s;
      const M = md.months.length;
      const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 0.016;
      s.last = now;

      let settled = true;
      if (s.reduced) {
        s.p = s.target;
      } else {
        s.time += dt;
        const step = dt / 1.15;
        if (Math.abs(s.target - s.p) > 1e-4) {
          s.p += Math.sign(s.target - s.p) * Math.min(step, Math.abs(s.target - s.p));
          settled = false;
        }
      }
      const k = s.reduced ? 1 : 1 - Math.exp(-dt / 0.11);
      for (let l = 0; l < md.lanes.length; l++) {
        const dimTo = s.lane === -1 || s.lane === l ? 1 : 0.4;
        const hotTo = s.lane === l ? 1 : 0;
        s.dim[l] += (dimTo - s.dim[l]) * k;
        s.hot[l] += (hotTo - s.hot[l]) * k;
        if (Math.abs(dimTo - s.dim[l]) > 0.004 || Math.abs(hotTo - s.hot[l]) > 0.004) settled = false;
      }

      // Per-month easing: the sort sweeps left to right through time.
      const eM = new Float32Array(M);
      for (let m = 0; m < M; m++) eM[m] = ease(clamp01(s.p * 1.5 - (m / M) * 0.5));
      const pe = ease(s.p);

      // Resting ribbon: thickness follows how much I was committing that month.
      const cy = (L.H - AXIS) / 2 + 6;
      const sig = new Float32Array(M + 2);
      let maxSig = 1;
      for (let m = 0; m < M; m++) {
        const a = md.totals[Math.max(0, m - 1)];
        const c = md.totals[Math.min(M - 1, m + 1)];
        const v = 1.1 + Math.sqrt(0.25 * a + 0.5 * md.totals[m] + 0.25 * c);
        sig[m + 1] = v;
        if (v > maxSig) maxSig = v;
      }
      sig[0] = sig[1];
      sig[M + 1] = sig[M];
      const sigScale = (cy - 34) / 2.4 / maxSig;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, L.W, L.H);
      ctx.globalCompositeOperation = blend;

      const half = ((L.pitch - L.labelH) / 2) * 0.74;
      const t = s.time;
      const big = L.wide ? 1.9 : 1.4;
      const small = L.wide ? 1.2 : 0.9;
      for (let l = 0; l < md.lanes.length; l++) {
        const hot = s.hot[l];
        const r = Math.round(dot[0] + (accent[0] - dot[0]) * hot);
        const g = Math.round(dot[1] + (accent[1] - dot[1]) * hot);
        const b = Math.round(dot[2] + (accent[2] - dot[2]) * hot);
        const a = Math.min(1, alpha * (L.wide ? 1 : 0.72) * s.dim[l] * (1 + hot * 0.45));
        ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
        const ly = laneCenter(L, l);
        const end = md.laneStart[l + 1];
        for (let i = md.laneStart[l]; i < end; i++) {
          const m = md.month[i];
          const e = eM[m];
          const f = (m + md.u[i]) / M;
          const si = m + md.u[i] + 0.5;
          const s0 = Math.floor(si);
          const sg = (sig[s0] + (sig[s0 + 1] - sig[s0]) * (si - s0)) * sigScale;
          const xr = f * L.W;
          const yr = cy + md.g[i] * sg + Math.sin(f * 5.4 + t * 0.16) * 7;
          const xl = f * L.plotW;
          const yl = ly + md.v[i] * half;
          const amp = s.reduced ? 0 : 2.4 - 1.9 * e;
          const ph = md.phase[i];
          const x = xr + (xl - xr) * e + Math.cos(t * 0.5 + ph * 1.3) * amp * 0.7;
          const y = yr + (yl - yr) * e + Math.sin(t * 0.7 + ph) * amp;
          if (md.big[i]) ctx.fillRect(x - big / 2, y - big / 2, big, big);
          else ctx.fillRect(x - small / 2, y - small / 2, small, small);
        }
      }

      if (glow) {
        bctx.clearRect(0, 0, bloom.width, bloom.height);
        bctx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
      }

      // Axis, ticks and notes are drawn after the bloom copy so they stay crisp.
      ctx.globalCompositeOperation = "source-over";
      const axisW = L.W + (L.plotW - L.W) * pe;
      ctx.fillStyle = rule;
      ctx.fillRect(0, L.axisY, axisW, 1);
      ctx.font = `11px ${font}`;
      ctx.textBaseline = "alphabetic";
      for (let m = 0; m < M; m++) {
        if (!md.months[m].endsWith("-01")) continue;
        const x = Math.round((m / M) * axisW);
        ctx.fillStyle = rule;
        ctx.fillRect(x, L.axisY, 1, 5);
        ctx.fillStyle = ink;
        ctx.textAlign = "left";
        ctx.fillText(md.months[m].slice(0, 4), x + 5, L.axisY + 19);
      }

      if (s.month >= 0 && pe > 0.5) {
        const x = Math.round(((s.month + 0.5) / M) * L.plotW);
        ctx.globalAlpha = (pe - 0.5) * 2;
        ctx.fillStyle = rule;
        ctx.fillRect(x, L.top, 1, L.axisY - L.top);
        ctx.globalAlpha = 1;
      }

      if (pe < 1) {
        const peak = md.totals.indexOf(Math.max(...md.totals));
        const notes: [number, string, CanvasTextAlign][] = [
          [md.months.indexOf("2020-08"), L.wide ? "2020 · first commits, school years in Tokyo" : "2020 · school, Tokyo", "left"],
          [md.months.indexOf("2024-09"), "2024 · BITS Pilani", "right"],
          [peak, `${monthLabel(md.months[peak])} · ${fmt(md.totals[peak])} commits`, "right"],
        ];
        ctx.globalAlpha = 1 - pe;
        notes.forEach(([m, text, align], n) => {
          if (m < 0 || (!L.wide && n === 1)) return;
          const x = Math.round(((m + 0.5) / M) * L.W);
          const yText = L.wide ? 14 + (n === 2 ? 0 : 22) : 12 + n * 9;
          const reach = cy - sig[m + 1] * sigScale * 1.5 - 8;
          ctx.fillStyle = rule;
          if (reach > yText + 8) ctx.fillRect(x, yText + 7, 1, reach - yText - 7);
          ctx.fillStyle = ink;
          ctx.textAlign = align;
          ctx.fillText(text, align === "left" ? x - 1 : x + 1, yText);
        });
        ctx.globalAlpha = 1;
      }

      if (s.visible && !document.hidden && (!s.reduced ? true : !settled)) {
        s.raf = requestAnimationFrame(frame);
      }
    };

    const kick = () => {
      if (!s.raf && s.visible && !document.hidden) {
        s.last = 0;
        s.raf = requestAnimationFrame(frame);
      }
    };
    kickRef.current = kick;

    const io = new IntersectionObserver(
      ([entry]) => {
        s.visible = entry.isIntersecting;
        kick();
      },
      { rootMargin: "80px" },
    );
    io.observe(stage);

    const onTheme = () => {
      readTheme();
      kick();
    };
    const onMotion = () => {
      s.reduced = motion.matches;
      kick();
    };
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    scheme.addEventListener("change", onTheme);
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", kick);
    document.fonts?.ready.then(onTheme);
    setReady(true);

    return () => {
      io.disconnect();
      mo.disconnect();
      scheme.removeEventListener("change", onTheme);
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", kick);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      kickRef.current = () => {};
    };
  }, [width]);

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const M = model.months.length;
      if (x < 0 || x > layout.plotW || y > layout.axisY + 8) {
        setProbe((p) => (p ? null : p));
        return;
      }
      const month = Math.min(M - 1, Math.max(0, Math.floor((x / layout.plotW) * M)));
      const l = Math.min(
        model.lanes.length - 1,
        Math.max(0, Math.floor((y - layout.top) / layout.pitch)),
      );
      setProbe((p) => (p && p.month === month && p.lane === l ? p : { month, lane: l }));
      setLane(l);
    },
    [model, layout],
  );

  const first = model.months[Array.from(model.totals).findIndex((t) => t > 0)] ?? model.months[0];
  const last = model.months[model.months.length - 1];
  const probed = resolved && probe ? probe : null;

  return (
    <figure className="field" data-resolved={resolved} data-ready={ready}>
      <div className="field-head">
        <p className="field-read" aria-live="off">
          {probed ? (
            <>
              <span className="num strong">{monthLabel(model.months[probed.month])}</span>
              <span className="sep" />
              <span className="num">{fmt(model.totals[probed.month])} commits</span>
              <span className="sep" />
              <span className="accent">
                {model.lanes[probed.lane].name}{" "}
                <span className="num">{fmt(model.laneMonth[probed.lane][probed.month])}</span>
              </span>
            </>
          ) : (
            <>
              <span className="num strong">{fmt(model.count)} commits</span>
              <span className="sep" />
              <span className="num">
                {monthLabel(first)} to {monthLabel(last)}
              </span>
              <span className="sep hide-s" />
              <span className="hide-s">one point each</span>
            </>
          )}
        </p>
        <button
          type="button"
          className="chip"
          aria-pressed={resolved}
          onClick={() => setPinned(!resolved)}
        >
          <span className="chip-glyph" aria-hidden />
          {resolved ? "Release" : "Sort by project"}
        </button>
      </div>

      <div
        ref={stageRef}
        className="field-stage"
        style={{ height: layout.H }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => {
          setHover(false);
          setProbe(null);
          setLane(-1);
        }}
        onPointerMove={onMove}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" && !resolved) setPinned(true);
        }}
      >
        <div className="field-ghost" aria-hidden />
        <canvas ref={bloomRef} className="field-bloom" aria-hidden />
        <canvas
          ref={canvasRef}
          className="field-canvas"
          role="img"
          aria-label={`${fmt(model.count)} commits from ${monthLabel(first)} to ${monthLabel(last)}, drawn as one point each along a time axis and sortable into ${model.lanes.length} project lanes. The lanes and their totals are listed next to the chart.`}
        />
        <ul className="lanes" data-wide={layout.wide}>
          {model.lanes.map((l, i) => (
            <li
              key={l.label}
              style={{
                top: layout.top + i * layout.pitch,
                height: layout.wide ? layout.pitch : layout.labelH,
                left: layout.wide ? layout.plotW + 20 : 0,
                transitionDelay: resolved ? `${180 + i * 34}ms` : "0ms",
              }}
            >
              <button
                type="button"
                tabIndex={resolved ? 0 : -1}
                data-on={lane === i}
                onPointerEnter={() => setLane(i)}
                onFocus={() => {
                  setLane(i);
                  setProbe(null);
                }}
                onBlur={() => setLane(-1)}
              >
                <span>{l.name}</span>
                <span className="num">{fmt(l.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <figcaption>
        Each point is one commit across my public, private and organisation repositories. Private
        work is grouped by theme instead of named. Counts are default-branch commits, refreshed
        weekly from GitHub.
      </figcaption>
    </figure>
  );
}
