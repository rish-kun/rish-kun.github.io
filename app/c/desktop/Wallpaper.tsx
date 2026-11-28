"use client";

import { useEffect, useRef } from "react";

// Tokyo on the left horizon, Rajasthan dunes rolling in from the right.
// Follows the system theme: night with a moon, or day with a low sun.
const stars = Array.from({ length: 46 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.678;
  return { x: (a - Math.floor(a)) * 1600, y: (b - Math.floor(b)) * 430, r: 0.6 + ((i * 7) % 5) * 0.22 };
});

const towers: [number, number, number][] = [
  [40, 34, 70], [78, 26, 108], [108, 40, 84], [152, 22, 132], [178, 44, 96], [226, 30, 150],
  [260, 38, 110], [302, 24, 170], [330, 46, 120], [380, 30, 92], [414, 40, 138], [458, 26, 104],
  [488, 44, 76], [536, 28, 118], [568, 36, 64],
];

export default function Wallpaper() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        svg.style.setProperty("--mx", String(e.clientX / window.innerWidth - 0.5));
        svg.style.setProperty("--my", String(e.clientY / window.innerHeight - 0.5));
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg ref={ref} className="dk-wall" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="dk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sky-0)" />
          <stop offset="0.62" stopColor="var(--sky-1)" />
          <stop offset="1" stopColor="var(--sky-2)" />
        </linearGradient>
        <radialGradient id="dk-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="var(--orb)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--orb)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#dk-sky)" />
      <g className="dk-stars">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} />
        ))}
      </g>
      <g className="dk-par" style={{ ["--d" as string]: 6 }}>
        <circle cx="1130" cy="330" r="230" fill="url(#dk-glow)" />
        <circle cx="1130" cy="330" r="74" fill="var(--orb)" />
      </g>
      <g className="dk-par dk-city" style={{ ["--d" as string]: 10 }}>
        {towers.map(([x, w, h], i) => (
          <rect key={i} x={x} y={690 - h} width={w} height={h + 40} rx="1.5" />
        ))}
        <path d="M640 690 L664 540 L668 470 L672 540 L696 690 Z M655 600h26 M650 640h36" />
        <g className="dk-windows">
          {towers.flatMap(([x, w, h], i) =>
            Array.from({ length: Math.floor(h / 26) }, (_, r) =>
              (i + r) % 3 === 0 ? null : (
                <rect key={`${i}-${r}`} x={x + 6 + ((i * 5 + r * 7) % Math.max(1, w - 16))} y={700 - h + r * 24} width="4" height="6" />
              ),
            ),
          )}
        </g>
      </g>
      <path className="dk-par dk-dune d1" style={{ ["--d" as string]: 14 }} d="M-40 760 C 200 700 420 690 640 730 S 1020 640 1240 668 S 1560 700 1660 660 V1040 H-40Z" />
      <path className="dk-par dk-dune d2" style={{ ["--d" as string]: 22 }} d="M-40 850 C 240 760 470 800 720 820 S 1130 720 1380 760 S 1600 800 1660 780 V1040 H-40Z" />
      <path className="dk-par dk-dune d3" style={{ ["--d" as string]: 34 }} d="M-40 930 C 300 850 560 900 860 900 S 1320 840 1660 880 V1040 H-40Z" />
    </svg>
  );
}
