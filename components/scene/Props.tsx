"use client";

import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { B, Ball, C, Cyl, Halo, Hit, Hot, clay, mood } from "./kit";
import { cassetteTex, corkTex, dashTex, paperTex, posterTex, rng, tokyoTex, type Fonts } from "./textures";

const HALF = Math.PI / 2;

function useUnlit(map: THREE.Texture) {
  return useMemo(() => new THREE.MeshBasicMaterial({ map, toneMapped: false }), [map]);
}
function useLit(map: THREE.Texture, rough = 0.95) {
  return useMemo(() => new THREE.MeshStandardMaterial({ map, roughness: rough }), [map, rough]);
}

/** Runs fn every `every` seconds while the scene animates. */
function useEvery(every: number, fn: () => void) {
  const last = useRef(0);
  useFrame((s) => {
    if (mood.still) return;
    if (s.clock.elapsedTime - last.current > every) {
      last.current = s.clock.elapsedTime;
      fn();
    }
  });
}

/* ---------- desk: monitor, papers, cassette ---------- */

function Monitor({ fonts, glow }: { fonts: Fonts; glow: THREE.Texture }) {
  const dash = useMemo(() => dashTex(fonts), [fonts]);
  const mat = useUnlit(dash.t);
  useEvery(0.6, dash.step);
  useFrame(() => mat.color.setScalar(0.86 + 0.14 * mood.night));
  return (
    <Hot id="tracker" at={[1.45, 1.05, -2.58]} rot={[0, 0.2, 0]}>
      <B s={[0.5, 0.04, 0.3]} p={[0, 0.02, 0]} c={C.charcoal} />
      <B s={[0.09, 0.42, 0.06]} p={[0, 0.23, -0.04]} c={C.charcoal} />
      <B s={[1.3, 0.84, 0.08]} p={[0, 0.8, 0]} c={C.charcoal} r={0.05} />
      <mesh position={[0, 0.81, 0.042]} material={mat}>
        <planeGeometry args={[1.18, 0.7375]} />
      </mesh>
      <B s={[0.74, 0.04, 0.27]} p={[0.0, 0.02, 0.44]} c={C.cream} r={0.018} />
      <B s={[0.66, 0.012, 0.2]} p={[0.0, 0.044, 0.44]} c="#d9cfbd" r={0.005} cast={false} />
      <B s={[0.12, 0.05, 0.18]} p={[0.56, 0.025, 0.44]} c={C.cream} r={0.024} />
      <Halo p={[0, 0.8, 0.3]} size={2.6} color="#7f95ff" tex={glow} k={0.42} />
    </Hot>
  );
}

function Papers({ fonts }: { fonts: Fonts }) {
  const paper = useMemo(() => paperTex(fonts), [fonts]);
  const mat = useLit(paper.t);
  const sheets = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 6 }, (_, i) => ({ y: 0.011 + i * 0.021, a: (r() - 0.5) * 0.22, c: i % 2 ? "#fffaf0" : "#f1e7d3" }));
  }, []);
  return (
    <Hot id="dealproof" at={[0.74, 1.05, -2.26]} rot={[0, 0.12, 0]}>
      {sheets.map((s, i) => (
        <B key={i} s={[0.44, 0.02, 0.585]} p={[0, s.y, 0]} rot={[0, s.a, 0]} c={s.c} r={0.006} />
      ))}
      <mesh position={[0, 0.129, 0]} rotation={[-HALF, 0, sheets[5].a]} material={mat} receiveShadow>
        <planeGeometry args={[0.43, 0.573]} />
      </mesh>
      {/* the approval stamp */}
      <Cyl r={0.06} h={0.05} p={[0.33, 0.025, 0.2]} c={C.terracotta} />
      <Cyl r={0.028} h={0.1} p={[0.33, 0.1, 0.2]} c={C.woodDark} />
      <Ball r={0.045} p={[0.33, 0.17, 0.2]} c={C.woodDark} />
      <Hit s={[0.7, 0.3, 0.75]} p={[0.05, 0.14, 0.02]} />
    </Hot>
  );
}

function Cassette({ fonts }: { fonts: Fonts }) {
  const label = useMemo(() => cassetteTex(fonts), [fonts]);
  const mat = useLit(label.t, 0.7);
  const r1 = useRef<THREE.Group>(null!);
  const r2 = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    if (mood.still) return;
    r1.current.rotation.z -= dt * 1.6;
    r2.current.rotation.z -= dt * 1.1;
  });
  const reel = (ref: React.RefObject<THREE.Group>, x: number) => (
    <group ref={ref} position={[x, 0.181, 0.036]}>
      <Cyl r={0.032} h={0.016} rot={[HALF, 0, 0]} c={C.cream} cast={false} />
      <B s={[0.05, 0.012, 0.02]} c={C.charcoal} r={0.003} cast={false} />
      <B s={[0.012, 0.05, 0.02]} c={C.charcoal} r={0.003} cast={false} />
    </group>
  );
  return (
    <Hot id="hushnote" at={[2.3, 1.05, -2.24]} rot={[0, -0.22, 0]}>
      <B s={[0.56, 0.075, 0.4]} p={[0, 0.038, -0.16]} c={C.indigo} r={0.02} />
      <B s={[0.5, 0.065, 0.36]} p={[0.02, 0.108, -0.16]} c={C.saffron} r={0.02} />
      <group position={[0, 0.02, 0.1]} rotation={[-0.42, 0, 0]}>
        <B s={[0.64, 0.41, 0.07]} p={[0, 0.205, 0]} c={C.charcoal} r={0.025} />
        <mesh position={[0, 0.205, 0.0355]} material={mat}>
          <planeGeometry args={[0.61, 0.381]} />
        </mesh>
        {reel(r1, -0.09)}
        {reel(r2, 0.09)}
      </group>
      <Hit s={[0.8, 0.6, 0.7]} p={[0, 0.25, 0]} />
    </Hot>
  );
}

function Desk({ glow }: { glow: THREE.Texture }) {
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false }), []);
  useFrame(() => bulb.color.setRGB(1, 0.85 + 0.05 * mood.night, 0.55 + 0.15 * mood.night));
  return (
    <group>
      <B s={[2.72, 0.1, 1.06]} p={[1.5, 1.0, -2.4]} c={C.wood} r={0.03} />
      <B s={[0.1, 0.95, 0.1]} p={[0.26, 0.475, -2.84]} c={C.woodDark} />
      <B s={[0.1, 0.95, 0.1]} p={[0.26, 0.475, -1.96]} c={C.woodDark} />
      <B s={[0.78, 0.62, 0.96]} p={[2.42, 0.64, -2.4]} c={C.woodLight} />
      <B s={[0.66, 0.24, 0.03]} p={[2.42, 0.78, -1.915]} c={C.wood} />
      <B s={[0.66, 0.24, 0.03]} p={[2.42, 0.5, -1.915]} c={C.wood} />
      <Ball r={0.03} p={[2.42, 0.78, -1.89]} c={C.cream} />
      <Ball r={0.03} p={[2.42, 0.5, -1.89]} c={C.cream} />
      <B s={[0.1, 0.34, 0.1]} p={[2.74, 0.17, -2.84]} c={C.woodDark} />
      <B s={[0.1, 0.34, 0.1]} p={[2.74, 0.17, -1.96]} c={C.woodDark} />
      {/* lamp */}
      <group position={[0.4, 1.05, -2.74]}>
        <Cyl r={0.15} h={0.04} p={[0, 0.02, 0]} c={C.coral} />
        <Cyl r={0.02} h={0.52} p={[0, 0.28, 0]} c={C.charcoal} seg={8} />
        <group position={[0, 0.54, 0]} rotation={[0.5, 0, -0.75]}>
          <Cyl r={0.02} h={0.3} p={[0, 0.13, 0]} c={C.charcoal} seg={8} />
          <group position={[0, 0.3, 0]} rotation={[0, 0, -1.2]}>
            <Cyl r={0.19} rTop={0.07} h={0.22} p={[0, -0.05, 0]} c={C.coral} />
            <mesh position={[0, -0.14, 0]} material={bulb}>
              <sphereGeometry args={[0.075, 14, 10]} />
            </mesh>
          </group>
        </group>
        <Halo p={[0.3, 0.58, 0.22]} size={2.0} color="#ffb060" tex={glow} k={0.5} day={0.14} />
      </group>
      {/* mug */}
      <Cyl r={0.075} h={0.15} p={[0.3, 1.125, -2.08]} c={C.teal} />
      <Cyl r={0.06} h={0.01} p={[0.3, 1.2, -2.08]} c="#5a3a2c" cast={false} />
      {/* chair */}
      <group position={[0.92, 0, -1.02]} rotation={[0, 0.5, 0]}>
        <B s={[0.74, 0.11, 0.72]} p={[0, 0.63, 0]} c={C.coral} r={0.05} />
        {[
          [-0.3, -0.29],
          [0.3, -0.29],
          [-0.3, 0.29],
          [0.3, 0.29],
        ].map(([x, z], i) => (
          <B key={i} s={[0.07, 0.58, 0.07]} p={[x, 0.29, z]} c={C.woodDark} r={0.02} />
        ))}
        <B s={[0.07, 0.62, 0.07]} p={[-0.3, 0.95, 0.31]} c={C.woodDark} r={0.02} />
        <B s={[0.07, 0.62, 0.07]} p={[0.3, 0.95, 0.31]} c={C.woodDark} r={0.02} />
        <B s={[0.76, 0.4, 0.09]} p={[0, 1.14, 0.31]} c={C.coral} r={0.045} />
      </group>
      {/* snake plant */}
      <group position={[2.66, 0, -1.3]}>
        <Cyl r={0.2} rTop={0.24} h={0.36} p={[0, 0.18, 0]} c={C.cream} />
        <Cyl r={0.21} h={0.03} p={[0, 0.36, 0]} c="#5a3a2c" cast={false} />
        {[
          [0, 0.75, 0, 0.05, 0],
          [0.08, 0.6, 0.06, -0.22, 0.9],
          [-0.08, 0.66, 0.02, 0.2, 2.0],
          [0.02, 0.52, -0.08, 0.3, 3.3],
          [-0.03, 0.56, 0.09, -0.3, 4.4],
        ].map(([x, h, z, tilt, yaw], i) => (
          <group key={i} position={[x, 0.36, z]} rotation={[0, yaw, tilt]}>
            <B s={[0.11, h, 0.03]} p={[0, h / 2, 0]} c={i % 2 ? C.leaf : "#3f8a5a"} r={0.014} />
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------- the rack: semantic-cache ---------- */

function Rack() {
  const TRAYS = 5;
  const COLS = 6;
  const ROWS = 5;
  const N = TRAYS * COLS * ROWS;
  const inst = useRef<THREE.InstancedMesh>(null!);
  const heat = useMemo(() => new Float32Array(N), [N]);
  const st = useRef({ head: 0, hit: 37, hold: 0 });
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: new THREE.Vector3() }), []);
  const base = useMemo(() => new THREE.Color("#1f8f93"), []);
  const hot = useMemo(() => new THREE.Color("#b6fff0"), []);
  const hitC = useMemo(() => new THREE.Color("#ffb347"), []);
  const leds = useMemo(() => new THREE.MeshBasicMaterial({ color: "#6be39a", toneMapped: false }), []);

  const cell = (i: number, out: THREE.Vector3) => {
    const tray = Math.floor(i / (COLS * ROWS));
    const k = i % (COLS * ROWS);
    const row = Math.floor(k / COLS);
    const colI = k % COLS;
    return out.set(-0.3 + colI * 0.12, 1.42 - tray * 0.275, -0.26 + row * 0.13);
  };

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const s = st.current;
    if (!mood.still) {
      if (s.hold > 0) {
        s.hold -= dt;
        if (s.hold <= 0) {
          s.head = 0;
          s.hit = Math.floor(Math.random() * N);
          heat.fill(0);
        }
      } else {
        const prev = Math.floor(s.head);
        s.head += dt * 62;
        for (let i = prev; i < Math.min(N, Math.floor(s.head)); i++) heat[i] = 1;
        if (s.head >= N) s.hold = 1.7;
      }
    }
    for (let i = 0; i < N; i++) {
      if (!mood.still && s.hold <= 0) heat[i] *= 1 - dt * 2.4;
      const isHit = i === s.hit && (s.hold > 0 || mood.still);
      cell(i, tmp.p);
      const pop = isHit ? 0.05 + (mood.still ? 0 : Math.sin(mood.t * 6) * 0.012) : 0;
      tmp.p.y += pop;
      tmp.m.compose(tmp.p, tmp.q.identity(), tmp.s.setScalar(isHit ? 1.25 : 1));
      inst.current.setMatrixAt(i, tmp.m);
      const h = heat[i];
      tmp.c.copy(base).multiplyScalar(0.55 + 0.25 * mood.night).lerp(hot, h);
      if (isHit) tmp.c.copy(hitC);
      inst.current.setColorAt(i, tmp.c);
    }
    inst.current.instanceMatrix.needsUpdate = true;
    if (inst.current.instanceColor) inst.current.instanceColor.needsUpdate = true;
    leds.color.setScalar(mood.still ? 1 : 0.55 + 0.45 * Math.sin(mood.t * 5) ** 2);
    leds.color.multiply(tmp.c.set("#6be39a"));
  });

  return (
    <Hot id="cache" at={[2.3, 0, 0.9]}>
      <B s={[0.98, 0.14, 0.98]} p={[0, 0.07, 0]} c={C.charcoal} r={0.04} />
      {[
        [-0.43, -0.43],
        [0.43, -0.43],
        [-0.43, 0.43],
        [0.43, 0.43],
      ].map(([x, z], i) => (
        <B key={i} s={[0.08, 1.46, 0.08]} p={[x, 0.86, z]} c={C.cream} r={0.03} />
      ))}
      <B s={[0.03, 1.46, 0.8]} p={[-0.44, 0.86, 0]} c={C.navy} r={0.01} />
      <B s={[0.8, 1.46, 0.03]} p={[0, 0.86, -0.44]} c={C.navy} r={0.01} />
      <B s={[0.98, 0.13, 0.98]} p={[0, 1.655, 0]} c={C.cream} r={0.04} />
      {Array.from({ length: TRAYS }, (_, t) => (
        <B key={t} s={[0.82, 0.045, 0.82]} p={[0, 1.35 - t * 0.275, 0]} c="#1a1d3a" r={0.012} />
      ))}
      <instancedMesh ref={inst} args={[undefined, undefined, N]} frustumCulled={false}>
        <boxGeometry args={[0.085, 0.085, 0.085]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {[-0.3, -0.2, -0.1].map((x) => (
        <mesh key={x} position={[x, 1.655, 0.492]} material={leds}>
          <boxGeometry args={[0.05, 0.035, 0.012]} />
        </mesh>
      ))}
      <B s={[0.3, 0.05, 0.012]} p={[0.25, 1.655, 0.492]} c={C.saffron} r={0.005} cast={false} />
    </Hot>
  );
}

/* ---------- walls: poster, tokyo, corkboard ---------- */

function Poster({ fonts }: { fonts: Fonts }) {
  const poster = useMemo(() => posterTex(fonts), [fonts]);
  const mat = useLit(poster.t, 0.8);
  const band = useRef<THREE.Group>(null!);
  useFrame(() => {
    if (!mood.still) band.current.rotation.z = Math.sin(mood.t * 1.3) * 0.07;
  });
  return (
    <Hot id="fest" at={[1.95, 2.98, -2.985]}>
      <B s={[1.07, 1.48, 0.02]} p={[0, 0, 0]} c={C.cream} r={0.006} />
      <mesh position={[0, 0, 0.012]} material={mat}>
        <planeGeometry args={[1.02, 1.428]} />
      </mesh>
      <B s={[0.22, 0.08, 0.012]} p={[-0.45, 0.7, 0.02]} rot={[0, 0, 0.6]} c="#f6d9a0" r={0.003} cast={false} />
      <B s={[0.22, 0.08, 0.012]} p={[0.45, 0.7, 0.02]} rot={[0, 0, -0.6]} c="#f6d9a0" r={0.003} cast={false} />
      {/* wristband on a hook */}
      <group position={[0.82, -0.12, 0.03]}>
        <Ball r={0.035} c={C.woodDark} />
        <group ref={band}>
          <mesh position={[0, -0.19, 0.03]} scale={[1, 1.35, 1]} castShadow material={clay(C.saffron)}>
            <torusGeometry args={[0.13, 0.03, 8, 24]} />
          </mesh>
          <B s={[0.11, 0.07, 0.07]} p={[0, -0.365, 0.03]} c={C.coral} r={0.012} />
          <mesh position={[0.05, -0.2, 0.04]} scale={[1, 1.3, 1]} castShadow material={clay(C.teal)}>
            <torusGeometry args={[0.11, 0.026, 8, 24]} />
          </mesh>
        </group>
      </group>
    </Hot>
  );
}

function Tokyo({ glow }: { glow: THREE.Texture }) {
  const city = useMemo(() => tokyoTex(), []);
  const mat = useUnlit(city.t);
  useEvery(0.9, city.twinkle);
  useFrame(() => mat.color.setScalar(0.9 + 0.1 * mood.night));
  return (
    <Hot id="about" at={[-2.97, 2.62, 1.5]} rot={[0, HALF, 0]}>
      <B s={[1.98, 1.42, 0.09]} p={[0, 0, 0]} c={C.woodDark} r={0.03} />
      <B s={[1.82, 1.26, 0.095]} p={[0, 0, 0]} c={C.cream} r={0.01} />
      <mesh position={[0, 0, 0.05]} material={mat}>
        <planeGeometry args={[1.68, 1.12]} />
      </mesh>
      <Halo p={[0, 0, 0.35]} size={3.6} color="#ff5fa0" tex={glow} k={0.4} />
    </Hot>
  );
}

function Corkboard({ fonts }: { fonts: Fonts }) {
  const cork = useMemo(() => corkTex(fonts), [fonts]);
  const mat = useLit(cork.t, 1);
  return (
    <Hot id="openlane" at={[-2.97, 2.5, -1.62]} rot={[0, HALF, 0]}>
      <B s={[1.8, 1.24, 0.07]} p={[0, 0, 0]} c={C.wood} r={0.025} />
      <mesh position={[0, 0, 0.037]} material={mat} receiveShadow>
        <planeGeometry args={[1.68, 1.129]} />
      </mesh>
    </Hot>
  );
}

/* ---------- bookshelf: commit history ---------- */

const BOOK = [C.indigo, C.coral, C.sage, C.saffron, C.teal, C.pink, C.terracotta, C.navy];

function Bookshelf({ months }: { months: number[] }) {
  const filler = useMemo(() => {
    const r = rng(17);
    const out: { z: number; t: number; h: number; y: number; c: string; lean: number }[] = [];
    for (const y of [0.08, 0.7]) {
      let z = -2.78;
      while (z < -0.78) {
        const t = 0.07 + r() * 0.09;
        if (r() < 0.13) {
          z += 0.22;
          continue;
        }
        out.push({ z: z + t / 2, t, h: 0.3 + r() * 0.2, y, c: ["#d9c7a8", "#b9a488", "#c9b79a", "#a9b8a4", "#d6a98c", "#9aa2b8"][Math.floor(r() * 6)], lean: 0 });
        z += t + 0.012;
      }
    }
    return out;
  }, []);
  const books = useMemo(() => {
    const max = Math.max(1, ...months);
    // oldest month nearest the bed, newest by the corner: reads left to right from the camera
    const sizes = months.map((c) => Math.sqrt(c / max));
    const total = sizes.reduce((a, k) => a + 0.09 + 0.2 * k + 0.014, 0);
    let z = -2.62 + total;
    return months.map((c, i) => {
      const k = sizes[i];
      const t = 0.09 + 0.2 * k;
      const h = 0.3 + 0.42 * k;
      z -= t + 0.014;
      return { z: z + t / 2, t, h, c: BOOK[i % BOOK.length] };
    });
  }, [months]);
  const endZ = books.length ? books[0].z + books[0].t / 2 : -1;
  return (
    <group>
      {/* carcass */}
      <B s={[0.56, 0.07, 2.42]} p={[-2.7, 1.265, -1.7]} c={C.wood} />
      <B s={[0.56, 0.08, 2.42]} p={[-2.7, 0.04, -1.7]} c={C.wood} />
      <B s={[0.52, 0.05, 2.32]} p={[-2.7, 0.665, -1.7]} c={C.wood} />
      <B s={[0.56, 1.3, 0.07]} p={[-2.7, 0.65, -2.875]} c={C.wood} />
      <B s={[0.56, 1.3, 0.07]} p={[-2.7, 0.65, -0.525]} c={C.wood} />
      <B s={[0.04, 1.3, 2.4]} p={[-2.955, 0.65, -1.7]} c={C.woodDark} />
      {filler.map((b, i) => (
        <B key={i} s={[0.36, b.h, b.t]} p={[-2.7, b.y + b.h / 2, b.z]} c={b.c} r={0.012} cast={false} />
      ))}
      <Hot id="timeline" at={[-2.7, 1.3, 0]}>
        <B s={[0.3, 0.34, 0.05]} p={[0, 0.17, -2.66]} c={C.charcoal} r={0.012} />
        <B s={[0.3, 0.05, 0.2]} p={[0, 0.025, -2.74]} c={C.charcoal} r={0.012} />
        {books.map((b, i) => (
          <group key={i}>
            <B s={[0.4, b.h, b.t]} p={[0, b.h / 2, b.z]} c={b.c} r={0.016} />
            <B s={[0.405, 0.035, b.t + 0.004]} p={[0, b.h * 0.78, b.z]} c={C.cream} r={0.004} cast={false} />
          </group>
        ))}
        <B s={[0.3, 0.34, 0.05]} p={[0, 0.17, endZ + 0.045]} c={C.charcoal} r={0.012} />
        <B s={[0.3, 0.05, 0.2]} p={[0, 0.025, endZ + 0.12]} c={C.charcoal} r={0.012} />
        <Hit s={[0.6, 0.8, 2.3]} p={[0, 0.4, -1.7]} />
      </Hot>
    </group>
  );
}

/* ---------- kitchen counter: wok and the plant under glass ---------- */

function Kitchen() {
  const wok = useMemo(() => {
    const pts = [
      [0.0, 0.0],
      [0.1, 0.005],
      [0.2, 0.05],
      [0.28, 0.12],
      [0.31, 0.17],
      [0.325, 0.17],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 28);
  }, []);
  const wokMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3848", roughness: 0.45, metalness: 0.5, side: THREE.DoubleSide }), []);
  const ring = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ff6a3c", toneMapped: false }), []);
  const steam = useRef<THREE.Group>(null!);
  const steamMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff7ea", transparent: true, opacity: 0.4, depthWrite: false }), []);
  const toss = useRef<THREE.Group>(null!);
  useFrame(() => {
    if (mood.still) return;
    steam.current.children.forEach((m, i) => {
      const u = (mood.t * 0.32 + i / 4) % 1;
      m.position.set(Math.sin(u * 6 + i * 2) * 0.05, 0.2 + u * 0.55, Math.cos(u * 5 + i) * 0.04);
      m.scale.setScalar(0.5 + u * 0.9);
      (m as THREE.Mesh).visible = true;
      ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.42 * Math.sin(u * Math.PI);
    });
    ring.color.setRGB(1, 0.36 + 0.1 * Math.sin(mood.t * 3), 0.2);
    toss.current.position.y = Math.max(0, Math.sin(mood.t * 2.2)) * 0.035;
  });
  const steamMats = useMemo(() => [0, 1, 2, 3].map(() => steamMat.clone()), [steamMat]);
  return (
    <group>
      <B s={[1.5, 0.92, 0.66]} p={[-1.4, 0.46, -2.62]} c={C.cream} />
      <B s={[0.68, 0.72, 0.03]} p={[-1.76, 0.47, -2.285]} c={C.sage} />
      <B s={[0.68, 0.72, 0.03]} p={[-1.04, 0.47, -2.285]} c={C.sage} />
      <Ball r={0.035} p={[-1.5, 0.6, -2.26]} c={C.woodDark} />
      <Ball r={0.035} p={[-1.3, 0.6, -2.26]} c={C.woodDark} />
      <B s={[1.58, 0.07, 0.74]} p={[-1.4, 0.945, -2.6]} c={C.wood} />
      <Hot id="kitchen" at={[-1.8, 0.98, -2.58]}>
        <B s={[0.56, 0.05, 0.52]} p={[0, 0.025, 0]} c={C.charcoal} r={0.02} />
        <mesh position={[0, 0.053, 0]} rotation={[-HALF, 0, 0]} material={ring}>
          <ringGeometry args={[0.13, 0.17, 28]} />
        </mesh>
        <mesh geometry={wok} material={wokMat} position={[0, 0.07, 0]} castShadow />
        <Cyl r={0.022} h={0.34} p={[0.46, 0.27, 0.0]} rot={[0, 0, -1.25]} c={C.woodDark} seg={8} />
        <group ref={toss}>
          {[
            [0.0, 0.0, C.leaf],
            [0.1, 0.05, C.coral],
            [-0.09, 0.07, C.saffron],
            [0.04, -0.1, C.leaf],
            [-0.06, -0.07, C.coral],
            [0.13, -0.06, "#fff3d6"],
            [-0.14, -0.01, C.leaf],
          ].map(([x, z, c], i) => (
            <B key={i} s={[0.07, 0.045, 0.06]} p={[x as number, 0.13 + (i % 3) * 0.012, z as number]} rot={[0.3 * i, i, 0.2 * i]} c={c as string} r={0.018} cast={false} />
          ))}
        </group>
        <group ref={steam}>
          {steamMats.map((m, i) => (
            <mesh key={i} material={m} visible={false}>
              <sphereGeometry args={[0.07, 10, 8]} />
            </mesh>
          ))}
        </group>
        <Hit s={[0.9, 0.5, 0.6]} p={[0.1, 0.2, 0]} />
      </Hot>
      <Cloche />
    </group>
  );
}

function Cloche() {
  const glass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#e6f6ff", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false }),
    [],
  );
  const plant = useRef<THREE.Group>(null!);
  const cand = useRef<THREE.Group>(null!);
  const candMat = useMemo(() => new THREE.MeshStandardMaterial({ color: C.leaf, roughness: 0.8 }), []);
  const keep = useMemo(() => new THREE.Color(C.leaf), []);
  const drop = useMemo(() => new THREE.Color("#c9a25a"), []);
  useFrame(() => {
    if (mood.still) {
      cand.current.scale.setScalar(1);
      return;
    }
    plant.current.rotation.z = Math.sin(mood.t * 0.9) * 0.04;
    // one candidate leaf at a time: it grows, gets judged, stays or goes
    const cycle = 5.2;
    const n = Math.floor(mood.t / cycle);
    const u = (mood.t % cycle) / cycle;
    const kept = n % 3 !== 1;
    const grow = Math.min(1, u / 0.35);
    const fade = !kept && u > 0.7 ? 1 - (u - 0.7) / 0.3 : 1;
    cand.current.scale.setScalar(Math.max(0.001, grow * fade));
    candMat.color.copy(keep).lerp(drop, !kept && u > 0.5 ? Math.min(1, (u - 0.5) / 0.2) : 0);
  });
  const leaf = (x: number, y: number, z: number, yaw: number, s = 1, m?: THREE.Material) => (
    <mesh position={[x, y, z]} rotation={[0, yaw, 0.5]} scale={[0.085 * s, 0.03 * s, 0.05 * s]} material={m ?? clay(C.leaf)}>
      <sphereGeometry args={[1, 12, 8]} />
    </mesh>
  );
  return (
    <Hot id="harness" at={[-0.95, 0.98, -2.6]}>
      <Cyl r={0.25} h={0.06} p={[0, 0.03, 0]} c={C.woodDark} />
      <Cyl r={0.15} rTop={0.17} h={0.12} p={[0, 0.12, 0]} c={C.terracotta} />
      <Cyl r={0.155} h={0.02} p={[0, 0.18, 0]} c="#4a3328" cast={false} />
      <group ref={plant} position={[0, 0.18, 0]}>
        <Cyl r={0.014} h={0.3} p={[0, 0.15, 0]} c="#4f8a52" seg={6} />
        {leaf(0.07, 0.1, 0, 0)}
        {leaf(-0.07, 0.15, 0.02, 3.1)}
        {leaf(0.05, 0.2, -0.04, 0.9, 0.9)}
        {leaf(-0.04, 0.25, -0.03, 2.4, 0.85)}
        {leaf(0, 0.31, 0, 1.2, 0.7)}
        <group ref={cand} position={[0.03, 0.27, 0.05]}>
          {leaf(0.05, 0, 0.02, -0.6, 0.9, candMat)}
        </group>
      </group>
      <mesh position={[0, 0.25, 0]} material={glass} renderOrder={8}>
        <cylinderGeometry args={[0.23, 0.23, 0.38, 28, 1, true]} />
      </mesh>
      <mesh position={[0, 0.44, 0]} material={glass} renderOrder={8}>
        <sphereGeometry args={[0.23, 28, 12, 0, Math.PI * 2, 0, HALF]} />
      </mesh>
      <Ball r={0.035} p={[0, 0.69, 0]} c={C.woodDark} />
      <Hit s={[0.6, 0.8, 0.6]} p={[0, 0.36, 0]} />
    </Hot>
  );
}

/* ---------- bed ---------- */

function Bed() {
  const frame = "#2f6f73";
  return (
    <Hot id="admin" at={[-2.24, 0, 1.46]}>
      {[
        [-0.62, -1.3],
        [0.62, -1.3],
        [-0.62, 1.3],
        [0.62, 1.3],
      ].map(([x, z], i) => (
        <B key={i} s={[0.1, 0.34, 0.1]} p={[x, 0.17, z]} c={frame} />
      ))}
      <B s={[1.4, 0.2, 2.78]} p={[0, 0.4, 0]} c={frame} r={0.04} />
      <B s={[1.4, 1.05, 0.1]} p={[0, 0.72, -1.36]} c={frame} r={0.04} />
      <B s={[1.4, 0.5, 0.08]} p={[0, 0.52, 1.37]} c={frame} r={0.04} />
      <B s={[1.28, 0.24, 2.6]} p={[0, 0.61, 0]} c={C.white} r={0.09} />
      <B s={[1.34, 0.27, 1.5]} p={[0, 0.625, 0.54]} c={C.saffron} r={0.11} />
      <B s={[1.35, 0.275, 0.2]} p={[0, 0.63, -0.3]} c={C.cream} r={0.1} />
      <B s={[1.345, 0.272, 0.09]} p={[0, 0.628, 0.3]} c={C.coral} r={0.04} cast={false} />
      <B s={[1.345, 0.272, 0.09]} p={[0, 0.628, 0.52]} c={C.indigo} r={0.04} cast={false} />
      <B s={[0.94, 0.18, 0.5]} p={[0, 0.8, -0.96]} rot={[0.08, 0.06, 0]} c={C.white} r={0.085} />
      {/* room key and its tag */}
      <B s={[0.16, 0.02, 0.1]} p={[0.3, 0.775, 0.9]} rot={[0, 0.5, 0]} c={C.coral} r={0.008} />
      <Cyl r={0.045} h={0.015} p={[0.18, 0.772, 0.98]} c={C.steel} seg={12} />
    </Hot>
  );
}

/* ---------- floor: shoes, dumbbell, suitcase, fan ---------- */

function Shoe({ p, yaw, roll = 0 }: { p: [number, number, number]; yaw: number; roll?: number }) {
  return (
    <group position={p} rotation={[roll, yaw, 0]}>
      <B s={[0.72, 0.075, 0.26]} p={[0, 0.038, 0]} c={C.white} r={0.035} />
      <B s={[0.36, 0.13, 0.235]} p={[0.17, 0.13, 0]} c={C.coral} r={0.062} />
      <B s={[0.4, 0.2, 0.235]} p={[-0.15, 0.165, 0]} c={C.coral} r={0.08} />
      <B s={[0.17, 0.03, 0.18]} p={[-0.2, 0.262, 0]} c={C.navy} r={0.014} cast={false} />
      <B s={[0.18, 0.07, 0.15]} p={[0.0, 0.225, 0]} rot={[0, 0, -0.5]} c={C.cream} r={0.03} />
      {[0.07, 0.14, 0.21].map((x, i) => (
        <B key={i} s={[0.035, 0.022, 0.2]} p={[x, 0.2 - i * 0.012, 0]} c={C.white} r={0.008} cast={false} />
      ))}
      <B s={[0.26, 0.04, 0.24]} p={[-0.08, 0.13, 0]} rot={[0, 0, 0.38]} c={C.saffron} r={0.015} cast={false} />
      <B s={[0.03, 0.12, 0.08]} p={[-0.352, 0.2, 0]} c={C.cream} r={0.012} cast={false} />
    </group>
  );
}

function Floor() {
  return (
    <group>
      <Hot id="outside" at={[-0.62, 0.034, 2.28]} rot={[0, 0.72, 0]}>
        <Shoe p={[0, 0, 0]} yaw={0.12} />
        <Shoe p={[0.16, 0, 0.36]} yaw={-0.2} />
        {/* dumbbell */}
        <group position={[0.75, 0.1, 0.62]} rotation={[0, -0.4, 0]}>
          <Cyl r={0.028} h={0.42} rot={[0, 0, HALF]} c={C.steel} seg={10} />
          <Cyl r={0.1} h={0.09} p={[-0.19, 0, 0]} rot={[0, 0, HALF]} c={C.navy} seg={8} />
          <Cyl r={0.1} h={0.09} p={[0.19, 0, 0]} rot={[0, 0, HALF]} c={C.navy} seg={8} />
        </group>
        <Hit s={[1.3, 0.45, 1.2]} p={[0.3, 0.2, 0.3]} />
      </Hot>
      <Hot id="outside" at={[-1.12, 0, 2.62]} rot={[0, 0.2, 0]}>
        <B s={[0.54, 0.76, 0.3]} p={[0, 0.45, 0]} c={C.teal} r={0.08} />
        <B s={[0.55, 0.03, 0.31]} p={[0, 0.62, 0]} c="#256f6c" r={0.01} cast={false} />
        <B s={[0.55, 0.03, 0.31]} p={[0, 0.3, 0]} c="#256f6c" r={0.01} cast={false} />
        <Cyl r={0.014} h={0.3} p={[-0.12, 0.96, 0]} c={C.steel} seg={8} />
        <Cyl r={0.014} h={0.3} p={[0.12, 0.96, 0]} c={C.steel} seg={8} />
        <B s={[0.32, 0.045, 0.05]} p={[0, 1.11, 0]} c={C.charcoal} r={0.02} />
        <Cyl r={0.045} h={0.05} p={[-0.2, 0.045, 0.1]} rot={[HALF, 0, 0]} c={C.charcoal} seg={10} />
        <Cyl r={0.045} h={0.05} p={[0.2, 0.045, 0.1]} rot={[HALF, 0, 0]} c={C.charcoal} seg={10} />
        <B s={[0.1, 0.15, 0.012]} p={[0.14, 0.7, 0.158]} rot={[0, 0, 0.2]} c={C.saffron} r={0.004} cast={false} />
      </Hot>
      <Fan />
    </group>
  );
}

function Fan() {
  const head = useRef<THREE.Group>(null!);
  const blades = useRef<THREE.Group>(null!);
  useEffect(() => {
    head.current.rotation.y = -2.25;
  }, []);
  useFrame((_, dt) => {
    if (mood.still) return;
    head.current.rotation.y = -2.25 + Math.sin(mood.t * 0.45) * 0.55;
    blades.current.rotation.z -= Math.min(dt, 0.05) * 13;
  });
  return (
    <group position={[2.5, 0, 2.45]}>
      <Cyl r={0.3} h={0.06} p={[0, 0.03, 0]} c={C.cream} />
      <Cyl r={0.04} h={1.36} p={[0, 0.74, 0]} c={C.cream} seg={10} />
      <group ref={head} position={[0, 1.5, 0]}>
        <Cyl r={0.11} h={0.24} p={[0, 0, -0.04]} rot={[HALF, 0, 0]} c={C.charcoal} seg={14} />
        {[0.1, 0.2].map((z) => (
          <mesh key={z} position={[0, 0, z]} castShadow material={clay(C.cream)}>
            <torusGeometry args={[0.4, 0.018, 6, 30]} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.2]} material={clay(C.cream)}>
          <torusGeometry args={[0.2, 0.012, 6, 24]} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <B key={i} s={[0.02, 0.4, 0.02]} p={[Math.sin((i * Math.PI) / 3) * 0.2, Math.cos((i * Math.PI) / 3) * 0.2, 0.2]} rot={[0, 0, -(i * Math.PI) / 3]} c={C.cream} r={0.006} cast={false} />
        ))}
        <group ref={blades} position={[0, 0, 0.14]}>
          <Cyl r={0.07} h={0.07} rot={[HALF, 0, 0]} c={C.saffron} seg={12} />
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
              <B s={[0.3, 0.14, 0.02]} p={[0.2, 0, 0]} rot={[0.35, 0, 0]} c="#7fd0c4" r={0.008} cast={false} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

export function Props({ fonts, glow, months }: { fonts: Fonts; glow: THREE.Texture; months: number[] }) {
  return (
    <group>
      <Desk glow={glow} />
      <Monitor fonts={fonts} glow={glow} />
      <Papers fonts={fonts} />
      <Cassette fonts={fonts} />
      <Rack />
      <Poster fonts={fonts} />
      <Tokyo glow={glow} />
      <Corkboard fonts={fonts} />
      <Bookshelf months={months} />
      <Kitchen />
      <Bed />
      <Floor />
    </group>
  );
}
