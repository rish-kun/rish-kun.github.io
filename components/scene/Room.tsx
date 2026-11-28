"use client";

import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { B, C, Cyl, Hit, Hot, Slab, clay, damp, mood } from "./kit";
import { floorTex, rampTex, rugTex, windowLightTex, rng } from "./textures";

const lerpC = (out: THREE.Color, a: THREE.Color, b: THREE.Color, t: number) => out.copy(a).lerp(b, t);
const col = (s: string) => new THREE.Color(s);

/* ---------- lights that follow the mood ---------- */

const L = {
  hemiSky: [col("#ffe6cc"), col("#7c80c6")],
  hemiGround: [col("#c79ab8"), col("#221b3d")],
  key: [col("#ffd0a0"), col("#b4bcff")],
  fill: [col("#cdbcff"), col("#4d4ea6")],
};

export function Lights({ shadowSize }: { shadowSize: number }) {
  const hemi = useRef<THREE.HemisphereLight>(null!);
  const key = useRef<THREE.DirectionalLight>(null!);
  const fill = useRef<THREE.DirectionalLight>(null!);
  const lamp = useRef<THREE.PointLight>(null!);
  const screen = useRef<THREE.PointLight>(null!);
  const tokyo = useRef<THREE.PointLight>(null!);
  const rack = useRef<THREE.PointLight>(null!);
  const sun = useRef<THREE.PointLight>(null!);

  useFrame((s, dt) => {
    mood.night = damp(mood.night, mood.goal, 2.2, Math.min(dt, 0.05));
    mood.t = s.clock.elapsedTime;
    const n = mood.night;
    lerpC(hemi.current.color, L.hemiSky[0], L.hemiSky[1], n);
    lerpC(hemi.current.groundColor, L.hemiGround[0], L.hemiGround[1], n);
    hemi.current.intensity = 1.25 - 0.62 * n;
    lerpC(key.current.color, L.key[0], L.key[1], n);
    key.current.intensity = 2.3 - 1.75 * n;
    lerpC(fill.current.color, L.fill[0], L.fill[1], n);
    fill.current.intensity = 0.55 - 0.25 * n;
    const flick = mood.still ? 1 : 1 + Math.sin(mood.t * 9) * 0.015;
    lamp.current.intensity = (1.2 + 13 * n) * flick;
    screen.current.intensity = 0.4 + 3.6 * n;
    tokyo.current.intensity = 5.5 * n;
    rack.current.intensity = 0.3 + 3.2 * n;
    sun.current.intensity = 5 * (1 - n) + 1.2 * n;
    lerpC(sun.current.color, L.key[0], L.key[1], n);
  });

  return (
    <>
      <hemisphereLight ref={hemi} intensity={1.2} />
      <directionalLight
        ref={key}
        position={[6, 10, 3.2]}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
      >
        <orthographicCamera attach="shadow-camera" args={[-6.5, 6.5, 6.5, -6.5, 1, 30]} />
      </directionalLight>
      <directionalLight ref={fill} position={[-3, 5, 9]} />
      <pointLight ref={lamp} position={[0.62, 1.62, -2.5]} color="#ffb163" distance={7} decay={2} />
      <pointLight ref={screen} position={[1.55, 1.75, -1.85]} color="#93a8ff" distance={4} decay={2} />
      <pointLight ref={tokyo} position={[-2.3, 2.6, 1.5]} color="#ff6fa8" distance={4.6} decay={2} />
      <pointLight ref={rack} position={[2.5, 0.9, 1.55]} color="#6ff0d8" distance={3.2} decay={2} />
      <pointLight ref={sun} position={[-1.2, 2.3, -2.3]} distance={4.5} decay={2} />
    </>
  );
}

/* ---------- desert outside the window ---------- */

const skyVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = /* glsl */ `
uniform float uNight; uniform float uTime; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
void main(){
  vec2 uv = vUv;
  vec3 day = mix(vec3(1.0,0.86,0.58), vec3(0.97,0.58,0.47), smoothstep(0.28,0.62,uv.y));
  day = mix(day, vec3(0.52,0.46,0.76), smoothstep(0.58,1.0,uv.y));
  vec3 night = mix(vec3(0.20,0.17,0.42), vec3(0.03,0.04,0.15), smoothstep(0.25,1.0,uv.y));
  vec2 g = floor(uv * vec2(44.0, 42.0));
  float tw = 0.65 + 0.35 * sin(uTime * 1.7 + hash(g + 3.0) * 40.0);
  night += step(0.962, hash(g)) * tw * smoothstep(0.42, 0.7, uv.y);
  vec3 col = mix(day, night, uNight);
  vec2 sp = mix(vec2(0.66,0.43), vec2(0.70,0.78), uNight);
  float d = distance(uv, sp);
  vec3 disc = mix(vec3(1.0,0.96,0.78), vec3(0.97,0.95,0.86), uNight);
  float r = mix(0.115, 0.07, uNight);
  col += disc * mix(0.42, 0.22, uNight) * exp(-d * mix(4.5, 9.0, uNight));
  col = mix(col, disc, smoothstep(r, r - 0.01, d));
  float d1 = 0.36 + 0.05 * sin(uv.x * 5.0 + 0.5) + 0.018 * sin(uv.x * 13.0);
  float d2 = 0.26 + 0.07 * sin(uv.x * 3.6 + 2.4);
  float d3 = 0.14 + 0.06 * sin(uv.x * 4.4 + 4.6);
  vec3 c1 = mix(vec3(0.93,0.60,0.40), vec3(0.19,0.17,0.36), uNight);
  vec3 c2 = mix(vec3(0.84,0.45,0.30), vec3(0.14,0.12,0.28), uNight);
  vec3 c3 = mix(vec3(0.66,0.31,0.24), vec3(0.09,0.08,0.20), uNight);
  col = mix(col, c1, smoothstep(d1 + 0.006, d1, uv.y));
  col = mix(col, c2, smoothstep(d2 + 0.006, d2, uv.y));
  col = mix(col, c3, smoothstep(d3 + 0.006, d3, uv.y));
  gl_FragColor = vec4(col, 1.0);
}`;

function Desert() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        uniforms: { uNight: { value: 0 }, uTime: { value: 0 } },
        toneMapped: false,
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uNight.value = mood.night;
    mat.uniforms.uTime.value = mood.t;
  });
  return (
    <mesh position={[-1.4, 2.4, -3.19]} material={mat}>
      <planeGeometry args={[1.8, 1.7]} />
    </mesh>
  );
}

/* ---------- fake ambient occlusion along seams ---------- */

function seamGeo(a: number[], b: number[], out: number[]) {
  const g = new THREE.BufferGeometry();
  const p = [a, b, [b[0] + out[0], b[1] + out[1], b[2] + out[2]], [a[0] + out[0], a[1] + out[1], a[2] + out[2]]];
  g.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

function Seams({ ramp }: { ramp: THREE.Texture }) {
  const e = 0.012;
  const w = 0.028;
  const geos = useMemo(
    () => [
      seamGeo([-3, e, -3], [-3, e, 3], [1.0, 0, 0]),
      seamGeo([-3, e, -3], [3, e, -3], [0, 0, 1.0]),
      seamGeo([-3 + w, 0, -3], [-3 + w, 0, 3], [0, 1.0, 0]),
      seamGeo([-3, 0, -3 + w], [3, 0, -3 + w], [0, 1.0, 0]),
      seamGeo([-3 + w, 0, -3], [-3 + w, 4.2, -3], [0, 0, 0.9]),
      seamGeo([-3, 0, -3 + w], [-3, 4.2, -3 + w], [0.9, 0, 0]),
    ],
    [],
  );
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: ramp, color: "#4a2647", transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    [ramp],
  );
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} renderOrder={1} />
      ))}
    </>
  );
}

/* ---------- light through the window, and dust in it ---------- */

function WindowLight() {
  const tex = useMemo(() => windowLightTex(), []);
  const mat = useRef<THREE.MeshBasicMaterial>(null!);
  const mesh = useRef<THREE.Mesh>(null!);
  const day = useMemo(() => col("#ffbf7a"), []);
  const night = useMemo(() => col("#9db0ff"), []);
  useEffect(() => {
    const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    const shear = new THREE.Matrix4().makeShear(0, 0, 0, 0, 0.42, 0); // x follows z
    const t = new THREE.Matrix4().makeTranslation(-0.75, 0.014, -0.45);
    mesh.current.matrix.copy(t).multiply(shear).multiply(m);
    mesh.current.matrixAutoUpdate = false;
  }, []);
  useFrame(() => {
    lerpC(mat.current.color, day, night, mood.night);
    mat.current.opacity = 0.4 - 0.22 * mood.night;
  });
  return (
    <mesh ref={mesh} renderOrder={2}>
      <planeGeometry args={[2.0, 2.7]} />
      <meshBasicMaterial ref={mat} map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

function Dust({ glow }: { glow: THREE.Texture }) {
  const N = 70;
  const { geo, seeds } = useMemo(() => {
    const r = rng(5);
    const pos = new Float32Array(N * 3);
    const seeds: number[] = [];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = -2.6 + r() * 3.4;
      pos[i * 3 + 1] = 0.3 + r() * 3.2;
      pos[i * 3 + 2] = -2.8 + r() * 3.6;
      seeds.push(r() * 100);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, seeds };
  }, []);
  const mat = useRef<THREE.PointsMaterial>(null!);
  useFrame((_, dt) => {
    if (mood.still) return;
    const p = geo.attributes.position as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    const d = Math.min(dt, 0.05);
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      a[i * 3] += Math.sin(mood.t * 0.3 + s) * 0.05 * d;
      a[i * 3 + 1] += (0.035 + Math.sin(mood.t * 0.5 + s * 2) * 0.03) * d;
      a[i * 3 + 2] += Math.cos(mood.t * 0.27 + s) * 0.05 * d;
      if (a[i * 3 + 1] > 3.6) a[i * 3 + 1] = 0.3;
    }
    p.needsUpdate = true;
    mat.current.opacity = 0.55 - 0.25 * mood.night;
  });
  return (
    <points geometry={geo} renderOrder={6}>
      <pointsMaterial ref={mat} map={glow} size={4} sizeAttenuation={false} color="#fff0cf" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

/* ---------- fairy lights: one bulb per month of commits ---------- */

const BULB = ["#ffc15a", "#ff8a6a", "#ffd9a0", "#ff9fc0", "#8fe6d6"];

function lightPath(u: number, out: THREE.Vector3) {
  // u 0..1: front of the left wall, round the corner, to the end of the back wall
  const swag = (f: number) => 3.98 - 0.24 * Math.sin(Math.PI * (((f * 4) % 1) || 0.0001));
  if (u < 0.5) {
    const f = u / 0.5;
    out.set(-2.9, swag(f), 2.75 - f * 5.6);
  } else {
    const f = (u - 0.5) / 0.5;
    out.set(-2.85 + f * 5.65, swag(f), -2.9);
  }
  return out;
}

export function FairyLights({ commits, glow }: { commits: number[]; glow: THREE.Texture }) {
  const N = commits.length;
  const bulbs = useRef<THREE.InstancedMesh>(null!);
  const halos = useRef<THREE.InstancedMesh>(null!);
  const haloMat = useRef<THREE.MeshBasicMaterial>(null!);
  const data = useMemo(() => {
    const max = Math.max(1, ...commits);
    const v = new THREE.Vector3();
    return commits.map((c, i) => {
      const p = lightPath((i + 0.5) / N, v).clone();
      p.y -= 0.07;
      return { p, k: Math.sqrt(c / max), c: new THREE.Color(c > 0 ? BULB[i % BULB.length] : "#b9a9a0") };
    });
  }, [commits, N]);
  const wire = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 120; i++) pts.push(lightPath(i / 120, new THREE.Vector3()));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.012, 5, false);
  }, []);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color(), s: new THREE.Vector3(), q: new THREE.Quaternion() }), []);

  useFrame(({ camera }) => {
    const n = mood.night;
    data.forEach((d, i) => {
      const tw = mood.still ? 1 : 0.86 + 0.14 * Math.sin(mood.t * 2.1 + i * 1.7);
      const lit = d.k > 0 ? 0.42 + 0.58 * d.k : 0.12;
      const b = (0.62 + 0.75 * n) * lit * tw;
      const sz = 0.05 + 0.032 * d.k;
      tmp.m.compose(d.p, tmp.q.identity(), tmp.s.setScalar(sz));
      bulbs.current.setMatrixAt(i, tmp.m);
      bulbs.current.setColorAt(i, tmp.c.copy(d.c).multiplyScalar(Math.min(1.6, 0.55 + b)));
      const hs = (0.2 + 0.5 * d.k) * (0.55 + 0.45 * tw);
      tmp.m.compose(d.p, camera.quaternion, tmp.s.setScalar(hs));
      halos.current.setMatrixAt(i, tmp.m);
      halos.current.setColorAt(i, tmp.c.copy(d.c).multiplyScalar(lit));
    });
    bulbs.current.instanceMatrix.needsUpdate = true;
    halos.current.instanceMatrix.needsUpdate = true;
    if (bulbs.current.instanceColor) bulbs.current.instanceColor.needsUpdate = true;
    if (halos.current.instanceColor) halos.current.instanceColor.needsUpdate = true;
    haloMat.current.opacity = 0.12 + 0.75 * n;
  });

  return (
    <group>
      <mesh geometry={wire} material={clay("#4a3a44")} />
      <instancedMesh key={`b${N}`} ref={bulbs} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh key={`h${N}`} ref={halos} args={[undefined, undefined, N]} frustumCulled={false} renderOrder={7}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={haloMat} map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* ---------- the shell ---------- */

export function Room({ glow, phone }: { glow: THREE.Texture; phone: boolean }) {
  const floor = useMemo(() => floorTex(), []);
  const rug = useMemo(() => rugTex(), []);
  const ramp = useMemo(() => rampTex(), []);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ map: floor, roughness: 0.9 }), [floor]);
  const rugMat = useMemo(() => new THREE.MeshStandardMaterial({ map: rug, roughness: 1 }), [rug]);
  const groundMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: glow, color: "#2a1238", transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }),
    [glow],
  );
  const wall = clay(C.wall);
  const wallB = clay(C.wallB);
  const frame = clay(C.white);

  return (
    <group>
      {/* soft shadow the whole diorama sits on */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, -0.47, 0.3]} material={groundMat} renderOrder={-1}>
        <planeGeometry args={[17, 17]} />
      </mesh>

      {/* plinth and floor */}
      <B s={[6.25, 0.45, 6.25]} p={[-0.125, -0.226, -0.125]} c={C.plinth} r={0.06} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[6, 6]} />
      </mesh>

      {/* left wall */}
      <Slab s={[0.25, 4.2, 6.25]} p={[-3.125, 2.1, -0.125]} m={wall} />
      {/* back wall, around the window */}
      <Slab s={[0.7, 4.2, 0.25]} p={[-2.65, 2.1, -3.125]} m={wallB} />
      <Slab s={[3.5, 4.2, 0.25]} p={[1.25, 2.1, -3.125]} m={wallB} />
      <Slab s={[1.8, 1.55, 0.25]} p={[-1.4, 0.775, -3.125]} m={wallB} />
      <Slab s={[1.8, 0.95, 0.25]} p={[-1.4, 3.725, -3.125]} m={wallB} />
      {/* wall caps */}
      <Slab s={[0.27, 0.05, 6.27]} p={[-3.125, 4.2, -0.125]} c={C.white} cast={false} />
      <Slab s={[6.02, 0.05, 0.27]} p={[0.0, 4.2, -3.125]} c={C.white} cast={false} />

      {/* two-tone hostel paint */}
      <Slab s={[0.02, 1.15, 6]} p={[-2.99, 0.575, 0]} c={C.dado} cast={false} />
      <Slab s={[6, 1.15, 0.02]} p={[0, 0.575, -2.99]} c={C.dado} cast={false} />
      <Slab s={[0.035, 0.06, 6]} p={[-2.983, 1.18, 0]} c={C.white} cast={false} />
      <Slab s={[6, 0.06, 0.035]} p={[0, 1.18, -2.983]} c={C.white} cast={false} />
      <Slab s={[0.05, 0.14, 6]} p={[-2.975, 0.07, 0]} c={C.woodDark} cast={false} />
      <Slab s={[6, 0.14, 0.05]} p={[0, 0.07, -2.975]} c={C.woodDark} cast={false} />

      <Seams ramp={ramp} />

      {/* window */}
      <Desert />
      <Hot id="now" at={[-1.4, 2.4, -3.1]}>
        <B s={[1.98, 0.1, 0.34]} p={[0, 0.81, 0]} m={frame} />
        <B s={[1.98, 0.1, 0.34]} p={[0, -0.81, 0]} m={frame} />
        <B s={[0.1, 1.7, 0.34]} p={[-0.86, 0, 0]} m={frame} />
        <B s={[0.1, 1.7, 0.34]} p={[0.86, 0, 0]} m={frame} />
        <B s={[0.055, 1.6, 0.07]} p={[0, 0, 0.04]} m={frame} />
        <B s={[1.7, 0.055, 0.07]} p={[0, 0, 0.04]} m={frame} />
        <B s={[2.16, 0.08, 0.42]} p={[0, -0.88, 0.24]} m={frame} />
        <Hit s={[1.8, 1.6, 0.1]} p={[0, 0, 0]} />
      </Hot>
      {/* curtain, pulled to one side */}
      <Cyl r={0.022} h={2.5} p={[-1.4, 3.42, -2.88]} rot={[0, 0, Math.PI / 2]} c={C.woodDark} seg={8} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} r={0.075} h={1.95} p={[-0.52 + i * 0.105, 2.44, -2.88 + (i % 2) * 0.03]} c={i === 1 ? "#f07a5e" : C.coral} seg={12} />
      ))}
      <B s={[0.36, 0.07, 0.2]} p={[-0.42, 2.2, -2.87]} c={C.saffron} />

      <WindowLight />
      {!phone && <Dust glow={glow} />}

      {/* rug */}
      <B s={[2.96, 0.03, 2.06]} p={[0.35, 0.016, 1.2]} c="#f6e6c9" r={0.012} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.034, 1.2]} receiveShadow material={rugMat}>
        <planeGeometry args={[2.9, 2.0]} />
      </mesh>
    </group>
  );
}
