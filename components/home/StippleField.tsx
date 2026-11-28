"use client";

import { useEffect, useRef } from "react";

/**
 * The stage background: a stippled interference pattern, drawn in code.
 * Two ripple sources, sampled as dots — denser where the waves reinforce.
 * Deterministic (seeded), static, redrawn on resize and theme change.
 * Colour comes from --stage-dot. Without JS the stage is a flat field.
 */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function draw(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--stage-dot").trim() || "#f4ecd6";

  const rand = mulberry32(20261128);
  // sources sit just outside the frame so only the wavefronts cross it
  const ax = w * 0.16, ay = h * 1.12;
  const bx = w * 0.92, by = -h * 0.2;
  const wave = Math.max(9, Math.min(15, w / 84));
  const n = Math.round((w * h) / 6);
  for (let i = 0; i < n; i++) {
    const x = rand() * w;
    const y = rand() * h;
    // squash the vertical axis so rings read as seen at an angle
    const ra = Math.hypot(x - ax, (y - ay) * 1.9);
    const rb = Math.hypot(x - bx, (y - by) * 1.6);
    const v = 0.58 * Math.sin(ra / wave) + 0.42 * Math.sin(rb / (wave * 1.35));
    const density = Math.pow((v + 1) / 2, 2.8);
    const keep = rand();
    const size = 0.7 + rand() * 1.1;
    if (keep < density * 0.9 + 0.004) {
      ctx.globalAlpha = 0.45 + density * 0.55;
      ctx.fillRect(x, y, size, size);
    }
  }
}

export function StippleField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => draw(canvas));
    };
    schedule();
    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    const theme = new MutationObserver(schedule);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      media.removeEventListener("change", schedule);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
