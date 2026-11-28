"use client";

import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { HotCtx, damp, mood, type HotState } from "./kit";
import { FairyLights, Lights, Room } from "./Room";
import { Props } from "./Props";
import { glowTex, type Fonts } from "./textures";
import type { Story } from "@/lib/stories";

export type Input = { az: number; el: number; px: number; py: number };
export type Inset = { side: "right" | "bottom"; size: number };

const D2R = Math.PI / 180;

function Rig({ focus, input, inset }: { focus: Story["cam"] | null; input: Input; inset: Inset }) {
  const { camera, size } = useThree();
  const s = useRef({ az: 45, el: 30, zoom: 0, ox: 0, oy: 0, p: new THREE.Vector3(0, 1.55, 0), ready: false });
  const v = useMemo(() => ({ dir: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), t: new THREE.Vector3(), g: new THREE.Vector3() }), []);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const w = size.width;
    const h = size.height;
    const wide = w > 900;
    let az: number, el: number, zoom: number, ox: number, oy: number;
    if (focus) {
      const freeW = inset.side === "right" ? w - inset.size : w;
      const freeH = inset.side === "bottom" ? h - inset.size : h;
      zoom = Math.min(freeW, freeH * 1.2) / focus.span;
      az = (focus.az ?? 45) + input.az * 0.35;
      el = (focus.el ?? 30) + input.el * 0.35;
      v.g.set(focus.p[0], focus.p[1], focus.p[2]);
      ox = inset.side === "right" ? -inset.size / 2 : 0;
      oy = inset.side === "bottom" ? inset.size / 2 + 12 : 0;
    } else {
      zoom = Math.min(w / (wide ? 12.9 : 9.2), h / (wide ? 10.3 : 12));
      az = 45 + input.az + input.px * 3;
      el = 30 + input.el - input.py * 1.6;
      v.g.set(0, 1.5, 0);
      ox = wide ? w * 0.085 : 0;
      oy = wide ? -h * 0.045 : h * 0.012;
    }
    const st = s.current;
    if (!st.ready) {
      st.ready = true;
      st.zoom = zoom * 0.94;
      st.az = az - 7;
      st.el = el + 3;
      st.ox = ox;
      st.oy = oy;
      st.p.copy(v.g);
    }
    const k = 3.4;
    st.az = damp(st.az, az, k, dt);
    st.el = damp(st.el, el, k, dt);
    st.zoom = damp(st.zoom, zoom, k, dt);
    st.ox = damp(st.ox, ox, k, dt);
    st.oy = damp(st.oy, oy, k, dt);
    st.p.x = damp(st.p.x, v.g.x, k, dt);
    st.p.y = damp(st.p.y, v.g.y, k, dt);
    st.p.z = damp(st.p.z, v.g.z, k, dt);

    const a = st.az * D2R;
    const e = st.el * D2R;
    v.dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    v.right.set(Math.cos(a), 0, -Math.sin(a));
    v.up.crossVectors(v.dir, v.right);
    v.t.copy(st.p).addScaledVector(v.right, -st.ox / st.zoom).addScaledVector(v.up, -st.oy / st.zoom);
    camera.position.copy(v.t).addScaledVector(v.dir, 40);
    camera.up.set(0, 1, 0);
    camera.lookAt(v.t);
    camera.zoom = st.zoom;
    camera.updateProjectionMatrix();
  });
  return null;
}

/** Keeps a demand-driven canvas fresh when React state changes. */
function Kick({ dep }: { dep: unknown }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    const id = setTimeout(invalidate, 60);
    return () => clearTimeout(id);
  }, [dep, invalidate]);
  return null;
}

export default function Scene({
  hot,
  focus,
  input,
  inset,
  night,
  still,
  paused,
  phone,
  months,
  history,
  tick,
  onReady,
}: {
  hot: HotState;
  focus: Story["cam"] | null;
  input: Input;
  inset: Inset;
  night: boolean;
  still: boolean;
  paused: boolean;
  phone: boolean;
  months: number[];
  history: number[];
  tick: number;
  onReady: () => void;
}) {
  const [fonts, setFonts] = useState<Fonts | null>(null);
  const glow = useMemo(() => glowTex(), []);

  useEffect(() => {
    const cs = getComputedStyle(document.body);
    const f: Fonts = {
      display: cs.getPropertyValue("--font-display").trim() || "Georgia, serif",
      body: cs.getPropertyValue("--font-body").trim() || "system-ui, sans-serif",
      mono: cs.getPropertyValue("--font-mono").trim() || "ui-monospace, monospace",
    };
    let alive = true;
    const done = () => alive && setFonts(f);
    const loads = [`800 40px ${f.display}`, `italic 700 40px ${f.display}`, `500 20px ${f.mono}`, `400 20px ${f.mono}`].map((d) =>
      document.fonts.load(d).catch(() => null),
    );
    const cap = setTimeout(done, 1800);
    Promise.all(loads).then(done);
    return () => {
      alive = false;
      clearTimeout(cap);
    };
  }, []);

  mood.goal = night ? 1 : 0;
  mood.still = still;
  const first = useRef(true);
  if (first.current) {
    first.current = false;
    mood.night = mood.goal;
  }

  return (
    <Canvas
      orthographic
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={phone ? [1, 1.5] : [1, 2]}
      frameloop={paused ? "never" : still ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      camera={{ position: [28, 22, 28], zoom: 60, near: 0.1, far: 140 }}
      style={{ touchAction: "pan-y" }}
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(onReady))}
    >
      <HotCtx.Provider value={hot}>
        <Rig focus={focus} input={input} inset={inset} />
        <Kick dep={`${hot.hover}|${hot.active}|${night}|${inset.side}|${inset.size}|${fonts ? 1 : 0}|${months.join()}|${tick}`} />
        <Lights shadowSize={phone ? 1024 : 2048} />
        <Room glow={glow} phone={phone} />
        <FairyLights commits={history} glow={glow} />
        {fonts && <Props fonts={fonts} glow={glow} months={months} />}
      </HotCtx.Provider>
    </Canvas>
  );
}
