"use client";

import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { createContext, useContext, useRef, type ReactNode } from "react";

/** Shared, mutable scene mood. night: 0 = dusk, 1 = night. still = reduced motion. */
export const mood = { night: 0, goal: 0, still: false, t: 0 };

export const C = {
  wall: "#f4e3c8",
  wallB: "#f0dcc0",
  dado: "#9fbfb0",
  plinth: "#c9694a",
  wood: "#c98a58",
  woodDark: "#8d5a3a",
  woodLight: "#e2b07c",
  cream: "#fbf3e4",
  white: "#fffaf2",
  saffron: "#f2a33a",
  coral: "#e8604a",
  terracotta: "#c9573c",
  indigo: "#3a4690",
  navy: "#252b55",
  teal: "#2f8f8a",
  sage: "#8fb39a",
  leaf: "#5fa364",
  pink: "#f0a7b4",
  charcoal: "#2e2b3a",
  steel: "#8f93a6",
  ink: "#1d1a2b",
};

export function damp(a: number, b: number, lambda: number, dt: number) {
  if (mood.still) return b;
  return a + (b - a) * (1 - Math.exp(-lambda * dt));
}

const mats = new Map<string, THREE.MeshStandardMaterial>();
type ClayOpts = { rough?: number; metal?: number; emissive?: string; ei?: number; opacity?: number; flat?: boolean };
/** Cached clay material. */
export function clay(color: string, o: ClayOpts = {}) {
  const key = color + JSON.stringify(o);
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.rough ?? 0.86,
      metalness: o.metal ?? 0,
      emissive: o.emissive ?? "#000000",
      emissiveIntensity: o.ei ?? 0,
      transparent: o.opacity !== undefined,
      opacity: o.opacity ?? 1,
      depthWrite: o.opacity === undefined,
      flatShading: !!o.flat,
    });
    mats.set(key, m);
  }
  return m;
}

type V3 = [number, number, number];

/** Rounded clay box. s = size, p = centre. */
export function B({
  s,
  p,
  c = C.cream,
  r = 0.035,
  rot,
  m,
  cast = true,
  recv = true,
}: {
  s: V3;
  p?: V3;
  c?: string;
  r?: number;
  rot?: V3;
  m?: THREE.Material;
  cast?: boolean;
  recv?: boolean;
}) {
  const rad = Math.max(0.004, Math.min(r, Math.min(s[0], s[1], s[2]) / 2 - 0.002));
  return (
    <RoundedBox
      args={s}
      radius={rad}
      smoothness={3}
      position={p}
      rotation={rot}
      castShadow={cast}
      receiveShadow={recv}
      material={m ?? clay(c)}
    />
  );
}

/** Hard-edged box for architecture that has to join cleanly. */
export function Slab({ s, p, c, m, cast = true }: { s: V3; p: V3; c?: string; m?: THREE.Material; cast?: boolean }) {
  return (
    <mesh position={p} castShadow={cast} receiveShadow material={m ?? clay(c ?? C.wall)}>
      <boxGeometry args={s} />
    </mesh>
  );
}

export function Cyl({
  r,
  h,
  p,
  c = C.cream,
  rot,
  m,
  seg = 24,
  rTop,
  cast = true,
}: {
  r: number;
  h: number;
  p?: V3;
  c?: string;
  rot?: V3;
  m?: THREE.Material;
  seg?: number;
  rTop?: number;
  cast?: boolean;
}) {
  return (
    <mesh position={p} rotation={rot} castShadow={cast} receiveShadow material={m ?? clay(c)}>
      <cylinderGeometry args={[rTop ?? r, r, h, seg]} />
    </mesh>
  );
}

export function Ball({ r, p, c = C.cream, m, s, cast = true }: { r: number; p?: V3; c?: string; m?: THREE.Material; s?: V3; cast?: boolean }) {
  return (
    <mesh position={p} scale={s} castShadow={cast} receiveShadow material={m ?? clay(c)}>
      <sphereGeometry args={[r, 20, 14]} />
    </mesh>
  );
}

/* ---------- hotspots ---------- */

export type HotState = {
  hover: string | null;
  active: string | null;
  setHover: (id: string | null) => void;
  pick: (id: string) => void;
};
export const HotCtx = createContext<HotState>({ hover: null, active: null, setHover: () => {}, pick: () => {} });

const HOP_START = 1.1;
let hopOrder = 0;

/** A clickable object. Children are in local space around `at` (its base). */
export function Hot({
  id,
  at,
  children,
  rot,
  ...rest
}: { id: string; at: V3; rot?: V3; children: ReactNode } & Omit<ThreeElements["group"], "id">) {
  const ctx = useContext(HotCtx);
  const g = useRef<THREE.Group>(null!);
  const v = useRef(0);
  const order = useRef(-1);
  if (order.current < 0) order.current = hopOrder++ % 16;
  useFrame((s, dt) => {
    const on = ctx.hover === id ? 1 : 0;
    v.current = damp(v.current, on, 12, dt);
    let hop = 0;
    if (!mood.still) {
      const t = s.clock.elapsedTime - HOP_START - order.current * 0.09;
      if (t > 0 && t < 0.55) hop = Math.sin((t / 0.55) * Math.PI) * 0.11;
    }
    g.current.position.y = v.current * 0.07 + hop;
    g.current.scale.setScalar(1 + v.current * 0.035);
  });
  return (
    <group position={at} rotation={rot} {...rest}>
      <group
        ref={g}
        onPointerOver={(e) => {
          e.stopPropagation();
          ctx.setHover(id);
        }}
        onPointerOut={() => ctx.setHover(null)}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          ctx.pick(id);
        }}
      >
        {children}
      </group>
    </group>
  );
}

/** Invisible, generous hit area for small things. */
const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
export function Hit({ s, p }: { s: V3; p: V3 }) {
  return (
    <mesh position={p} material={hitMat}>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** Additive halo that only shows after dark. */
export function Halo({ p, size, color, tex, k = 1, day = 0 }: { p: V3; size: number; color: string; tex: THREE.Texture; k?: number; day?: number }) {
  const ref = useRef<THREE.SpriteMaterial>(null!);
  useFrame(() => {
    ref.current.opacity = (day + (1 - day) * mood.night) * k;
  });
  return (
    <sprite position={p} scale={[size, size, 1]} renderOrder={5}>
      <spriteMaterial ref={ref} map={tex} color={color} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
}
