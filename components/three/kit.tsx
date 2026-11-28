"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/* ------------------------------------------------------------------ */
/* Environment hooks                                                   */
/* ------------------------------------------------------------------ */

export type Scheme = "light" | "dark";

export function useScheme(): Scheme {
  const [scheme, setScheme] = useState<Scheme>("light");
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const set = () => setScheme(mq.matches ? "dark" : "light");
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return scheme;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return reduced;
}

/** "Lite" = phones, small tablets and low-core machines: fewer filaments, lower DPR, cheaper shadows. */
export function isLiteDevice(): boolean {
  if (typeof window === "undefined") return false;
  const narrow = window.matchMedia("(max-width: 820px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 8;
  return narrow || coarse || cores <= 4;
}

/* ------------------------------------------------------------------ */
/* Palette: the canvas must match the CSS page exactly                 */
/* ------------------------------------------------------------------ */

export const PALETTE = {
  light: {
    bg: "#f5f5f7",
    spot: "#ffffff",
    ink: "#1d1d1f",
    shadow: "#2a2a35",
    ice: "#0a7cff",
    ember: "#ff6a00",
    alu: "#d6d8dc",
    aluDark: "#b9bcc2",
    glass: "#ffffff",
    env: 1,
    envBg: "#a3a5aa",
  },
  dark: {
    bg: "#000000",
    spot: "#17171a",
    ink: "#f5f5f7",
    shadow: "#000000",
    ice: "#5ab8ff",
    ember: "#ff8a2a",
    alu: "#8e9198",
    aluDark: "#3a3c41",
    glass: "#e8f0ff",
    env: 0.9,
    envBg: "#0b0b0d",
  },
} as const;

export type Pal = (typeof PALETTE)[Scheme];

/* ------------------------------------------------------------------ */
/* The studio: softbox environment, seamless sweep floor, contact AO   */
/* ------------------------------------------------------------------ */

const floorVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const floorFrag = /* glsl */ `
uniform vec3 uBg;
uniform vec3 uSpot;
uniform vec2 uCenter;
uniform float uRadius;
varying vec2 vUv;
void main() {
  float d = distance(vUv, uCenter) / uRadius;
  float k = 1.0 - smoothstep(0.0, 1.0, d);
  gl_FragColor = vec4(mix(uBg, uSpot, k * k), 1.0);
  #include <colorspace_fragment>
}`;

export function Studio({
  pal,
  lite,
  shadowY = -0.75,
  shadowScale = 9,
  shadowOpacity = 0.55,
  spotRadius = 0.32,
  shadowFrames = Infinity,
}: {
  pal: Pal;
  lite: boolean;
  shadowY?: number;
  shadowScale?: number;
  shadowOpacity?: number;
  spotRadius?: number;
  shadowFrames?: number;
}) {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    scene.background = new THREE.Color(pal.bg);
  }, [scene, pal.bg]);

  useEffect(() => {
    gl.transmissionResolutionScale = lite ? 0.5 : 1;
  }, [gl, lite]);

  const floorUniforms = useMemo(
    () => ({
      uBg: { value: new THREE.Color(pal.bg) },
      uSpot: { value: new THREE.Color(pal.spot) },
      uCenter: { value: new THREE.Vector2(0.5, 0.5) },
      uRadius: { value: spotRadius },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    floorUniforms.uBg.value.set(pal.bg);
    floorUniforms.uSpot.value.set(pal.spot);
    floorUniforms.uRadius.value = spotRadius;
  }, [pal, spotRadius, floorUniforms]);

  return (
    <>
      <Environment resolution={lite ? 128 : 256} frames={1} environmentIntensity={pal.env}>
        <color attach="background" args={[pal.envBg]} />
        {/* key light: big overhead softbox */}
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        {/* two tall strip boxes: the long highlights on glass and metal */}
        <Lightformer form="rect" intensity={3.2} position={[-5, 1.5, 1.5]} rotation-y={Math.PI / 2} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[5, 1.2, -1]} rotation-y={-Math.PI / 2} scale={[8, 0.9, 1]} />
        {/* back rim */}
        <Lightformer form="rect" intensity={1.4} position={[0, 1, -6]} scale={[12, 1.2, 1]} />
        {/* soft fill from the camera side */}
        <Lightformer form="circle" intensity={0.8} position={[0, 0.5, 7]} scale={4} />
      </Environment>
      <directionalLight position={[2, 5, 3]} intensity={0.6} />
      <mesh rotation-x={-Math.PI / 2} position={[0, shadowY - 0.002, 0]} renderOrder={-2}>
        <planeGeometry args={[60, 60]} />
        <shaderMaterial
          vertexShader={floorVert}
          fragmentShader={floorFrag}
          uniforms={floorUniforms}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <ContactShadows
        position={[0, shadowY, 0]}
        scale={shadowScale}
        far={3}
        blur={2.6}
        opacity={shadowOpacity}
        resolution={lite ? 256 : 512}
        color={pal.shadow}
        frames={shadowFrames}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Callout projector: pins DOM labels to named 3D anchors              */
/* ------------------------------------------------------------------ */

const v = new THREE.Vector3();

/**
 * Every frame, finds `[data-callout=id]` elements inside `root`, projects the
 * matching named Object3D (`name="anchor:id"`) to screen space, and writes a
 * translate() + side class. Visibility is driven by CSS (data-on), not here.
 */
export function CalloutProjector({ root }: { root: React.RefObject<HTMLElement | null> }) {
  const { scene, camera, size } = useThree();
  const cache = useRef<{ el: HTMLElement; obj: THREE.Object3D | undefined }[] | null>(null);

  useFrame(() => {
    const host = root.current;
    if (!host) return;
    if (!cache.current) {
      cache.current = Array.from(host.querySelectorAll<HTMLElement>("[data-callout]")).map((el) => ({
        el,
        obj: scene.getObjectByName(`anchor:${el.dataset.callout}`),
      }));
    }
    for (const c of cache.current) {
      if (!c.obj) {
        c.obj = scene.getObjectByName(`anchor:${c.el.dataset.callout}`);
        if (!c.obj) continue;
      }
      c.obj.getWorldPosition(v).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      // keep labels on screen: flip to the other side near an edge
      const pref = (c.el.dataset.pref ??= c.el.dataset.side ?? "r");
      const side = pref === "r" && x > size.width - 170 ? "l" : pref === "l" && x < 170 ? "r" : pref;
      if (c.el.dataset.side !== side) c.el.dataset.side = side;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* Small maths helpers for choreography                                */
/* ------------------------------------------------------------------ */

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0→1 as f goes a→b, then 1→0 as f goes c→d. */
export const window4 = (a: number, b: number, c: number, d: number, f: number) => smooth(a, b, f) * (1 - smooth(c, d, f));
export const lerp = THREE.MathUtils.lerp;
