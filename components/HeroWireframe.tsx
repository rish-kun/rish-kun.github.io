"use client";

import { useEffect, useRef } from "react";

/*
 * The hero's wireframe icosahedron, drawn as plain SVG lines.
 *
 * It used to be a three.js scene. The geometry is small enough (two
 * subdivided icosahedra, 120 edges each) to project by hand, so the server
 * renders a finished still frame and the browser only animates it when
 * motion is allowed. No WebGL, no extra bundle.
 */

type Vec = [number, number, number];
type Edge = [number, number];

const PHI = (1 + Math.sqrt(5)) / 2;

function normalize([x, y, z]: Vec): Vec {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
}

function buildIcosphere(): { vertices: Vec[]; edges: Edge[] } {
  const vertices: Vec[] = (
    [
      [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
      [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
      [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
    ] as Vec[]
  ).map(normalize);

  const faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const midpoints = new Map<string, number>();
  const midpoint = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    const found = midpoints.get(key);
    if (found !== undefined) return found;
    const [ax, ay, az] = vertices[a];
    const [bx, by, bz] = vertices[b];
    vertices.push(normalize([ax + bx, ay + by, az + bz]));
    midpoints.set(key, vertices.length - 1);
    return vertices.length - 1;
  };

  const seen = new Set<string>();
  const edges: Edge[] = [];
  const addEdge = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push([a, b]);
  };

  for (const [a, b, c] of faces) {
    const ab = midpoint(a, b);
    const bc = midpoint(b, c);
    const ca = midpoint(c, a);
    addEdge(a, ab); addEdge(ab, b);
    addEdge(b, bc); addEdge(bc, c);
    addEdge(c, ca); addEdge(ca, a);
    addEdge(ab, bc); addEdge(bc, ca); addEdge(ca, ab);
  }

  return { vertices, edges };
}

function rotate([x, y, z]: Vec, rx: number, ry: number, rz = 0): Vec {
  // Z, then X, then Y.
  const cz = Math.cos(rz), sz = Math.sin(rz);
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y1 * cx - z * sx;
  const z2 = y1 * sx + z * cx;
  const cy = Math.cos(ry), sy = Math.sin(ry);
  return [x1 * cy + z2 * sy, y2, -x1 * sy + z2 * cy];
}

const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = 150;
const CAMERA = 6;
const INNER_SCALE = 0.55;

const SPHERE = buildIcosphere();
// The inner shape keeps a fixed offset so the two never line up.
const INNER_VERTICES = SPHERE.vertices.map((v) => {
  const [x, y, z] = rotate(v, 0.5, 0.8, 0.2);
  return [x * INNER_SCALE, y * INNER_SCALE, z * INNER_SCALE] as Vec;
});

type Line = { x1: number; y1: number; x2: number; y2: number; opacity: number };

const round = (n: number) => Math.round(n * 10) / 10;

function project(vertices: Vec[], scale: number, rx: number, ry: number): Line[] {
  const points = vertices.map((v) => {
    const [x, y, z] = rotate(v, rx, ry);
    const depth = CAMERA / (CAMERA - z);
    return [CENTER + x * RADIUS * depth, CENTER - y * RADIUS * depth, z] as Vec;
  });

  return SPHERE.edges.map(([a, b]) => {
    const [x1, y1, z1] = points[a];
    const [x2, y2, z2] = points[b];
    // Edges facing away fade back, which is what gives the shape its depth.
    const facing = ((z1 + z2) / 2 / scale + 1) / 2;
    return {
      x1: round(x1),
      y1: round(y1),
      x2: round(x2),
      y2: round(y2),
      opacity: Math.round((0.22 + 0.78 * facing) * 100) / 100,
    };
  });
}

const START = { rx: 0.35, ry: 0.6 };
const STILL_OUTER = project(SPHERE.vertices, 1, START.rx, START.ry);
const STILL_INNER = project(INNER_VERTICES, INNER_SCALE, START.rx, START.ry);

function paint(group: SVGGElement | null, lines: Line[]) {
  if (!group) return;
  const nodes = group.children;
  for (let i = 0; i < lines.length; i++) {
    const node = nodes[i] as SVGLineElement;
    const l = lines[i];
    node.setAttribute("x1", String(l.x1));
    node.setAttribute("y1", String(l.y1));
    node.setAttribute("x2", String(l.x2));
    node.setAttribute("y2", String(l.y2));
    node.setAttribute("stroke-opacity", String(l.opacity));
  }
}

export default function HeroWireframe({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const outerRef = useRef<SVGGElement>(null);
  const innerRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    let frame = 0;
    let last = 0;
    let visible = true;
    let spin = START.ry;
    let tilt = START.rx;
    const target = { tilt: START.rx, push: 0 };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      tilt += (target.tilt - tilt) * Math.min(1, dt * 4);
      spin += dt * (0.15 + target.push);
      paint(outerRef.current, project(SPHERE.vertices, 1, tilt, spin));
      paint(innerRef.current, project(INNER_VERTICES, INNER_SCALE, tilt, spin));
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const sync = () => {
      const shouldRun = visible && !document.hidden && !reduced.matches;
      if (shouldRun && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!shouldRun && frame) {
        stop();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      target.tilt = START.rx + ny * 0.5;
      target.push = nx * 0.25;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(svg);

    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    sync();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={className}
      aria-hidden
      focusable="false"
      fill="none"
      strokeLinecap="round"
    >
      <g ref={outerRef} className="stroke-line-strong" strokeWidth={1.1}>
        {STILL_OUTER.map((l, i) => (
          <line
            key={i}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            strokeOpacity={l.opacity}
            suppressHydrationWarning
          />
        ))}
      </g>
      <g ref={innerRef} className="stroke-accent" strokeWidth={1}>
        {STILL_INNER.map((l, i) => (
          <line
            key={i}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            strokeOpacity={l.opacity}
            suppressHydrationWarning
          />
        ))}
      </g>
      <circle cx={CENTER} cy={CENTER} r={3.5} className="fill-accent" />
    </svg>
  );
}
