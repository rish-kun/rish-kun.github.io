"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { type Pal, type Scheme, lerp, smooth, window4 } from "./kit";

/*
 * semantic-cache as a studio object: a glass block made of the four
 * structures an entry lives in. The vector layer holds the 100,000 rows
 * (as dashed filaments, one dash per slice of the 768 dims) that the
 * scan beam sweeps through.
 *
 * Choreography is a pure function of `f` (0 → 4, one unit per chapter).
 */

export const W = 2.4;
export const D = 1.3;
const LAYERS = [
  { id: "exact", h: 0.16 },
  { id: "vector", h: 0.86 },
  { id: "entry", h: 0.16 },
  { id: "heap", h: 0.16 },
] as const;
const SEAM = 0.008;
const HEAP_ROOT_X = -(W - 0.1) / 2 + 0.18;
const GAP = 0.3;
export const CRYSTAL_H = LAYERS.reduce((s, l) => s + l.h, 0) + SEAM * 3;

/* ------------------------------ shared uniforms ------------------------------ */

type Shared = {
  uInk: { value: THREE.Color };
  uAccent: { value: THREE.Color };
  uBeam: { value: number };
  uBeamOn: { value: number };
  uMatch: { value: number };
  uEvictHi: { value: number };
  uEvictGone: { value: number };
  uDark: { value: number };
};

const filamentVert = /* glsl */ `
attribute float aRow;
attribute float aVal;
uniform float uBeam;
uniform float uBeamOn;
uniform float uBeamGain;
uniform float uMatch;
uniform float uMatchRow;
uniform float uEvictRow;
uniform float uEvictHi;
uniform float uEvictGone;
uniform float uProbe;
uniform float uProbeRow;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uHiGain;
uniform float uPointSize;
varying vec4 vCol;
void main() {
  float dx = position.x - uBeam;
  float beam = uBeamOn * uBeamGain * exp(-dx * dx * 90.0);
  float wake = uBeamOn * uBeamGain * smoothstep(0.0, -0.6, dx) * 0.6;
  float isMatch = 1.0 - step(0.5, abs(aRow - uMatchRow));
  float isEvict = 1.0 - step(0.5, abs(aRow - uEvictRow));
  float isProbe = 1.0 - step(0.5, abs(aRow - uProbeRow));
  float hi = clamp(beam + isMatch * uMatch + isEvict * uEvictHi + isProbe * uProbe, 0.0, 1.0);
  float base = mix(0.35, 1.0, aVal) * uAlpha * (1.0 - 0.6 * uMatch * (1.0 - isMatch));
  float a = base + hi * uHiGain + isMatch * uMatch * 0.6 + wake * aVal * uAlpha * 2.0;
  a *= 1.0 - isEvict * uEvictGone;
  vCol = vec4(mix(uInk, uAccent, clamp(hi * 1.5 + wake, 0.0, 1.0)), clamp(a, 0.0, 1.0));
  gl_PointSize = uPointSize;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const filamentFrag = /* glsl */ `
varying vec4 vCol;
void main() {
  gl_FragColor = vCol;
  #include <colorspace_fragment>
}`;

function makeMaterial(shared: Shared, extra: Record<string, { value: number }>) {
  return new THREE.ShaderMaterial({
    vertexShader: filamentVert,
    fragmentShader: filamentFrag,
    uniforms: {
      ...shared,
      uBeamGain: { value: 0 },
      uMatchRow: { value: -1 },
      uEvictRow: { value: -1 },
      uProbe: { value: 0 },
      uProbeRow: { value: -1 },
      uPointSize: { value: 2 },
      uAlpha: { value: 0.3 },
      uHiGain: { value: 1 },
      ...extra,
    },
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

/** A lattice of dashes along X: ny × nz rows, nx dashes per row. Row ids are `iy * nz + iz`. */
function dashLattice(nx: number, ny: number, nz: number, w: number, h: number, d: number, fill: [number, number]) {
  const count = nx * ny * nz;
  const pos = new Float32Array(count * 6);
  const row = new Float32Array(count * 2);
  const val = new Float32Array(count * 2);
  const px = w / nx;
  let k = 0;
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let iy = 0; iy < ny; iy++) {
    const y = ny === 1 ? 0 : -h / 2 + (iy + 0.5) * (h / ny);
    for (let iz = 0; iz < nz; iz++) {
      const z = nz === 1 ? 0 : -d / 2 + (iz + 0.5) * (d / nz);
      const r = iy * nz + iz;
      for (let ix = 0; ix < nx; ix++) {
        const value = rnd();
        const len = px * (fill[0] + (fill[1] - fill[0]) * value);
        const x0 = -w / 2 + ix * px + (px - len) / 2;
        const o = k * 6;
        pos[o] = x0;
        pos[o + 1] = y;
        pos[o + 2] = z;
        pos[o + 3] = x0 + len;
        pos[o + 4] = y;
        pos[o + 5] = z;
        row[k * 2] = row[k * 2 + 1] = r;
        val[k * 2] = val[k * 2 + 1] = value;
        k++;
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aRow", new THREE.BufferAttribute(row, 1));
  g.setAttribute("aVal", new THREE.BufferAttribute(val, 1));
  g.computeBoundingSphere();
  return g;
}

/** A binary min-heap drawn flat: root on the left, five levels fanning right. */
function heapTree(w: number, d: number) {
  const levels = 5;
  const nodes: [number, number][] = [];
  for (let l = 0; l < levels; l++) {
    const n = 1 << l;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.18 + (l / (levels - 1)) * (w - 0.36);
      const z = n === 1 ? 0 : -d / 2 + 0.12 + (i / (n - 1)) * (d - 0.24);
      nodes.push([x, z]);
    }
  }
  const seg: number[] = [];
  const rows: number[] = [];
  const vals: number[] = [];
  // edges
  for (let c = 1; c < nodes.length; c++) {
    const p = (c - 1) >> 1;
    seg.push(nodes[p][0], 0, nodes[p][1], nodes[c][0], 0, nodes[c][1]);
    rows.push(1000 + c, 1000 + c);
    vals.push(0.15, 0.15);
  }
  // nodes as tiny crosses so they read as dots at any angle
  nodes.forEach(([x, z], i) => {
    const s = i === 0 ? 0.05 : 0.026;
    seg.push(x - s, 0, z, x + s, 0, z, x, 0, z - s, x, 0, z + s);
    rows.push(i, i, i, i);
    vals.push(0.9, 0.9, 0.9, 0.9);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
  g.setAttribute("aRow", new THREE.Float32BufferAttribute(rows, 1));
  g.setAttribute("aVal", new THREE.Float32BufferAttribute(vals, 1));
  g.computeBoundingSphere();
  return g;
}

/* ---------------------------------- object ---------------------------------- */

export type Drive = { f: number };

export default function Crystal({
  drive,
  pal,
  scheme,
  lite,
  reduced,
  idle = false,
  position = [0, 0, 0],
  scale = 1,
  baseYaw = -0.62,
}: {
  drive?: React.RefObject<Drive>;
  pal: Pal;
  scheme: Scheme;
  lite: boolean;
  reduced: boolean;
  idle?: boolean;
  position?: [number, number, number];
  scale?: number;
  baseYaw?: number;
}) {
  const root = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Group | null)[]>([]);
  const beamRef = useRef<THREE.Group>(null);
  const probeRef = useRef<THREE.Group>(null);
  const sealRef = useRef<THREE.Group>(null);
  const pinRef = useRef<THREE.Mesh>(null);
  const cur = useRef(0);

  const shared = useMemo<Shared>(
    () => ({
      uInk: { value: new THREE.Color() },
      uAccent: { value: new THREE.Color() },
      uBeam: { value: -9 },
      uBeamOn: { value: 0 },
      uMatch: { value: 0 },
      uEvictHi: { value: 0 },
      uEvictGone: { value: 0 },
      uDark: { value: 0 },
    }),
    [],
  );

  // 100,000 rows-worth of dashes on desktop; a 40% lattice on phones.
  const dims = lite ? { nx: 50, ny: 24, nz: 34 } : { nx: 50, ny: 40, nz: 50 };
  const MATCH_ROW = Math.floor(dims.ny * 0.62) * dims.nz + Math.floor(dims.nz * 0.7);
  const EVICT_ROW = Math.floor(dims.ny * 0.22) * dims.nz + Math.floor(dims.nz / 2);

  const geo = useMemo(
    () => ({
      vector: dashLattice(dims.nx, dims.ny, dims.nz, W - 0.16, 0.86 - 0.1, D - 0.14, [0.35, 0.92]),
      exact: dashLattice(28, 1, 12, W - 0.2, 0, D - 0.2, [0.1, 0.22]),
      entry: dashLattice(18, 1, 10, W - 0.2, 0, D - 0.2, [0.55, 0.95]),
      heap: heapTree(W - 0.1, D - 0.1),
      probe: dashLattice(14, 1, 1, 0.9, 0, 0, [0.35, 0.92]),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lite],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const mats = useMemo(() => {
    const vector = makeMaterial(shared, {});
    const exact = makeMaterial(shared, {});
    const entry = makeMaterial(shared, {});
    const heap = makeMaterial(shared, {});
    const probe = makeMaterial(shared, {});
    vector.uniforms.uBeamGain.value = 1;
    vector.uniforms.uMatchRow.value = MATCH_ROW;
    vector.uniforms.uEvictRow.value = EVICT_ROW;
    // exact index: one bucket is checked by the probe; another is the evicted entry's slot
    exact.uniforms.uProbeRow.value = 9;
    exact.uniforms.uEvictRow.value = 6;
    entry.uniforms.uEvictRow.value = 5;
    heap.uniforms.uEvictRow.value = 0; // GDS evicts the minimum: the heap root
    probe.uniforms.uProbeRow.value = 0;
    probe.uniforms.uProbe.value = 1;
    exact.uniforms.uPointSize.value = 3;
    return { vector, exact, entry, heap, probe };
  }, [shared, MATCH_ROW, EVICT_ROW]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useEffect(() => {
    shared.uInk.value.set(pal.ink);
    shared.uAccent.value.set(pal.ice);
    shared.uDark.value = scheme === "dark" ? 1 : 0;
    const k = scheme === "dark" ? 1.9 : 1.15;
    mats.vector.uniforms.uAlpha.value = (lite ? 0.1 : 0.045) * k;
    mats.vector.uniforms.uHiGain.value = 0.5;
    mats.exact.uniforms.uAlpha.value = 0.32 * k;
    mats.entry.uniforms.uAlpha.value = 0.28 * k;
    mats.heap.uniforms.uAlpha.value = 0.55 * k;
    mats.probe.uniforms.uAlpha.value = 0.9;
    const blending = scheme === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending;
    Object.values(mats).forEach((m) => {
      m.blending = blending;
      m.needsUpdate = true;
    });
  }, [pal, scheme, shared, mats, lite]);

  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        transmission: 1,
        thickness: 0.55,
        roughness: 0.06,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        specularIntensity: 1,
        envMapIntensity: 1.25,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => {
    glass.color.set(pal.glass);
    glass.attenuationColor.set(scheme === "dark" ? "#9ccfff" : "#dbeeff");
    glass.attenuationDistance = scheme === "dark" ? 3 : 6;
  }, [glass, pal, scheme]);
  useEffect(() => () => glass.dispose(), [glass]);

  const accentLine = useMemo(() => new THREE.LineBasicMaterial({ transparent: true, toneMapped: false }), []);
  const sealLine = useMemo(() => new THREE.LineBasicMaterial({ toneMapped: false }), []);
  const beamFill = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
    [],
  );
  useEffect(() => {
    accentLine.color.set(pal.ice);
    sealLine.color.set(pal.ice);
    beamFill.color.set(pal.ice);
    beamFill.blending = scheme === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending;
    beamFill.needsUpdate = true;
  }, [accentLine, sealLine, beamFill, pal, scheme]);

  // assembled layer centres, top to bottom
  const restY = useMemo(() => {
    let top = CRYSTAL_H / 2;
    return LAYERS.map((l) => {
      const y = top - l.h / 2;
      top -= l.h + SEAM;
      return y;
    });
  }, []);

  const rectOutline = useMemo(() => {
    const w = W + 0.05;
    const d = D + 0.05;
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-w / 2, 0, -d / 2),
      new THREE.Vector3(w / 2, 0, -d / 2),
      new THREE.Vector3(w / 2, 0, d / 2),
      new THREE.Vector3(-w / 2, 0, d / 2),
      new THREE.Vector3(-w / 2, 0, -d / 2),
    ]);
    return g;
  }, []);
  const beamOutline = useMemo(() => {
    const h = 0.86 - 0.06;
    const d = D - 0.08;
    return new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -h / 2, -d / 2),
      new THREE.Vector3(0, h / 2, -d / 2),
      new THREE.Vector3(0, h / 2, d / 2),
      new THREE.Vector3(0, -h / 2, d / 2),
      new THREE.Vector3(0, -h / 2, -d / 2),
    ]);
  }, []);

  useFrame((state, dt) => {
    const target = drive?.current?.f ?? 0;
    cur.current = reduced ? target : THREE.MathUtils.damp(cur.current, target, 5, Math.min(dt, 0.05));
    const f = cur.current;
    const t = state.clock.elapsedTime;
    const g = root.current;
    if (!g) return;

    if (idle) {
      // Hero still-life: a slow idle scan, nothing else moves.
      const loop = reduced ? 0.45 : (t * 0.16) % 1;
      shared.uBeam.value = lerp(-1.08, 1.08, loop);
      shared.uBeamOn.value = reduced ? 0.6 : Math.sin(loop * Math.PI) * 0.85;
      shared.uMatch.value = 0;
      if (beamRef.current) {
        beamRef.current.position.x = shared.uBeam.value;
        beamRef.current.visible = true;
      }
      beamFill.opacity = shared.uBeamOn.value * (scheme === "dark" ? 0.14 : 0.1);
      accentLine.opacity = shared.uBeamOn.value;
      if (probeRef.current) probeRef.current.visible = false;
      if (sealRef.current) sealRef.current.visible = false;
      if (pinRef.current) pinRef.current.visible = false;
      g.rotation.y = baseYaw;
      return;
    }

    // ---- choreography ----
    const explode = window4(2.25, 2.85, 3.35, 3.85, f);
    const turn = window4(1.55, 2.15, 2.45, 2.95, f);
    const yawIdle = reduced ? 0 : Math.sin(t * 0.25) * 0.03;
    // chapter 03 squares the block up to the camera so the rows read as rows
    g.rotation.y = lerp(baseYaw + f * 0.12 + yawIdle, -0.22, turn);
    g.rotation.x = 0.04 + explode * 0.1;
    g.position.y = position[1] + explode * 0.12;

    // layers spread from the centre while exploded
    layerRefs.current.forEach((lg, i) => {
      if (!lg) return;
      lg.position.y = restY[i] + (1.5 - i) * GAP * explode;
    });

    // 01 — the probe drops into the exact-match index, misses
    const drop = smooth(-0.3, 0.55, f);
    const probeVis = window4(-1, -0.5, 0.7, 0.95, f);
    if (probeRef.current) {
      probeRef.current.visible = probeVis > 0.01;
      probeRef.current.position.y = lerp(CRYSTAL_H / 2 + 0.55, restY[0], drop);
      mats.probe.uniforms.uProbe.value = probeVis;
    }
    mats.exact.uniforms.uProbe.value = window4(0.35, 0.55, 0.75, 1.0, f);

    // 02 — the scan
    const sweep = smooth(0.75, 1.55, f);
    shared.uBeam.value = lerp(-1.08, 1.08, sweep);
    shared.uBeamOn.value = window4(0.65, 0.8, 1.5, 1.7, f);
    shared.uMatch.value = smooth(1.45, 1.75, f) * (1 - smooth(2.4, 2.75, f));
    if (beamRef.current) {
      beamRef.current.visible = shared.uBeamOn.value > 0.01;
      beamRef.current.position.x = shared.uBeam.value;
    }
    beamFill.opacity = shared.uBeamOn.value * (scheme === "dark" ? 0.16 : 0.12);
    accentLine.opacity = shared.uBeamOn.value;

    // 04 — eviction across all four structures at once
    shared.uEvictHi.value = window4(2.75, 2.95, 3.1, 3.3, f);
    shared.uEvictGone.value = smooth(3.12, 3.32, f);
    if (pinRef.current) {
      const pin = window4(2.75, 2.95, 3.1, 3.3, f);
      pinRef.current.visible = pin > 0.01;
      (pinRef.current.material as THREE.MeshBasicMaterial).opacity = pin * 0.9;
      pinRef.current.scale.y = (CRYSTAL_H + 3 * GAP * explode + 0.12) / CRYSTAL_H;
    }

    // 05 — CRC-32 seal sweeps bottom to top
    const seal = smooth(3.55, 4.15, f);
    if (sealRef.current) {
      sealRef.current.visible = seal > 0.001 && seal < 0.999;
      sealRef.current.position.y = lerp(-CRYSTAL_H / 2, CRYSTAL_H / 2, seal);
    }
  });

  const layerContent = (id: (typeof LAYERS)[number]["id"]) => {
    switch (id) {
      case "vector":
        return <lineSegments geometry={geo.vector} material={mats.vector} frustumCulled={false} />;
      case "exact":
        return <lineSegments geometry={geo.exact} material={mats.exact} />;
      case "entry":
        return <lineSegments geometry={geo.entry} material={mats.entry} />;
      case "heap":
        return <lineSegments geometry={geo.heap} material={mats.heap} />;
    }
  };

  const evictPos = useMemo(() => {
    const iy = Math.floor(EVICT_ROW / dims.nz);
    const iz = EVICT_ROW % dims.nz;
    const h = 0.86 - 0.1;
    const d = D - 0.14;
    return { y: -h / 2 + (iy + 0.5) * (h / dims.ny), z: -d / 2 + (iz + 0.5) * (d / dims.nz) };
  }, [EVICT_ROW, dims.ny, dims.nz]);

  const matchPos = useMemo(() => {
    const iy = Math.floor(MATCH_ROW / dims.nz);
    const iz = MATCH_ROW % dims.nz;
    const h = 0.86 - 0.1;
    const d = D - 0.14;
    return { y: -h / 2 + (iy + 0.5) * (h / dims.ny), z: -d / 2 + (iz + 0.5) * (d / dims.nz) };
  }, [MATCH_ROW, dims.ny, dims.nz]);

  return (
    <group ref={root} position={position} scale={scale}>
      {LAYERS.map((l, i) => (
        <group key={l.id} ref={(el) => void (layerRefs.current[i] = el)} position-y={restY[i]}>
          <RoundedBox args={[W, l.h, D]} radius={Math.min(0.045, l.h / 3.2)} smoothness={lite ? 2 : 4} material={glass} renderOrder={1} />
          {layerContent(l.id)}
          <object3D name={`anchor:cache-${l.id}`} position={[W / 2, 0, D / 2]} />
          {l.id === "vector" && (
            <>
              <group ref={beamRef} visible={false}>
                <mesh material={beamFill} renderOrder={3}>
                  <planeGeometry args={[D - 0.08, 0.86 - 0.06]} />
                </mesh>
                <lineLoop geometry={beamOutline} material={accentLine} />
                <object3D name="anchor:cache-beam" position={[0, 0.86 / 2 - 0.03, D / 2 - 0.04]} />
              </group>
              <object3D name="anchor:cache-match" position={[W / 2 - 0.08, matchPos.y, matchPos.z]} />
              <object3D name="anchor:cache-rows" position={[-W / 2, 0.86 / 2, D / 2]} />
            </>
          )}
        </group>
      ))}
      {/* the evicted entry: one vertical pin of light through all four layers */}
      <mesh ref={pinRef} position={[HEAP_ROOT_X, 0, 0]} visible={false} renderOrder={4}>
        <boxGeometry args={[0.012, CRYSTAL_H, 0.012]} />
        <meshBasicMaterial color={pal.ice} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <group ref={probeRef} position={[0.2, CRYSTAL_H / 2 + 0.55, 0.15]} visible={false}>
        <lineSegments geometry={geo.probe} material={mats.probe} />
        <object3D name="anchor:cache-probe" position={[0.45, 0, 0]} />
      </group>
      <group ref={sealRef} visible={false}>
        <lineLoop geometry={rectOutline} material={sealLine} />
        <object3D name="anchor:cache-seal" position={[W / 2 + 0.03, 0, D / 2 + 0.03]} />
      </group>
    </group>
  );
}
