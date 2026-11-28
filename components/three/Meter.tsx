"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { type Pal, type Scheme, lerp, smooth, window4 } from "./kit";
import type { Drive } from "./Crystal";

/*
 * claude-tracker as a studio object: a machined aluminium puck with a sealed
 * core. The transcripts (dark glass discs) never leave the housing; the Rust
 * parser ring glows through a single 360° slot, and the only thing that
 * escapes is light: counts.
 */

export const R = 1;
export const H = 0.28; // half height
const SLOT = 0.0175; // half slot height

/** Build a lathe profile from corner points, rounding every corner with a small fillet. */
function filleted(points: [number, number][], radius: number, steps = 4) {
  const out: THREE.Vector2[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = new THREE.Vector2(...points[i]);
    if (i === 0 || i === points.length - 1) {
      out.push(p);
      continue;
    }
    const a = new THREE.Vector2(...points[i - 1]);
    const b = new THREE.Vector2(...points[i + 1]);
    const da = a.clone().sub(p);
    const db = b.clone().sub(p);
    const r = Math.min(radius, da.length() / 2.1, db.length() / 2.1);
    da.normalize();
    db.normalize();
    const p0 = p.clone().addScaledVector(da, r);
    const p1 = p.clone().addScaledVector(db, r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      // quadratic Bézier through the corner
      const q = p0
        .clone()
        .multiplyScalar((1 - t) * (1 - t))
        .addScaledVector(p, 2 * (1 - t) * t)
        .addScaledVector(p1, t * t);
      out.push(q);
    }
  }
  return out;
}

function lathe(points: [number, number][], radius: number, segments: number) {
  const g = new THREE.LatheGeometry(filleted(points, radius), segments);
  g.computeVertexNormals();
  return g;
}

const particleVert = /* glsl */ `
attribute vec3 aSeed; // angle, speed, phase
uniform float uTime;
uniform float uFlow;
uniform float uY;
uniform float uSize;
varying float vA;
void main() {
  float life = fract(aSeed.z + uTime * (0.08 + aSeed.y * 0.12));
  float r = 0.92 + life * 1.5;
  float ang = aSeed.x;
  vec3 p = vec3(cos(ang) * r, uY + (aSeed.y - 0.5) * 0.012, sin(ang) * r);
  // invisible inside the housing; fade in at the slot, fade out with distance
  float outside = smoothstep(1.0, 1.06, r);
  vA = outside * (1.0 - smoothstep(0.15, 0.9, life)) * uFlow * step(fract(aSeed.y * 7.0), uFlow + 0.05);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.6 + aSeed.y * 0.6) * (4.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const particleFrag = /* glsl */ `
uniform vec3 uColor;
varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.15, d) * vA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}`;

export default function Meter({
  drive,
  pal,
  scheme,
  lite,
  reduced,
  idle = false,
  position = [0, 0, 0],
  scale = 1,
  baseYaw = 0.5,
  tilt = 0,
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
  tilt?: number;
}) {
  const root = useRef<THREE.Group>(null);
  const capRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const discRefs = useRef<(THREE.Mesh | null)[]>([]);
  const chipRefs = useRef<(THREE.Group | null)[]>([]);
  const cur = useRef(0);
  const seg = lite ? 72 : 160;

  const geo = useMemo(() => {
    // lower cup: bottom face → outer wall → rim → inner wall → floor
    const cup = lathe(
      [
        [0.0001, -H],
        [R - 0.02, -H],
        [R, -H + 0.02],
        [R, -SLOT],
        [R - 0.07, -SLOT],
        [R - 0.07, -H + 0.07],
        [0.0001, -H + 0.07],
      ],
      0.03,
      seg,
    );
    // upper cap: top face with a turned groove, outer wall, rim, inner skirt, ceiling
    const cap = lathe(
      [
        [0.0001, H],
        [0.6, H],
        [0.61, H - 0.006],
        [0.64, H - 0.006],
        [0.65, H],
        [R - 0.02, H],
        [R, H - 0.02],
        [R, SLOT],
        [R - 0.07, SLOT],
        [R - 0.07, H - 0.07],
        [0.0001, H - 0.07],
      ],
      0.03,
      seg,
    );
    // the parser ring: the only lit part, sitting exactly behind the slot
    const ring = lathe(
      [
        [0.72, -0.012],
        [0.915, -0.012],
        [0.915, 0.012],
        [0.72, 0.012],
        [0.72, -0.012],
      ],
      0.004,
      seg,
    );
    const band = new THREE.CylinderGeometry(0.922, 0.922, 0.018, seg, 1, true);
    const disc = new THREE.CylinderGeometry(0.74, 0.74, 0.014, seg, 1);
    return { cup, cap, ring, band, disc };
  }, [seg]);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const alu = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        metalness: 1,
        roughness: 0.2,
        anisotropy: 0.3,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const aluInner = useMemo(
    () => new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.55, side: THREE.DoubleSide }),
    [],
  );
  const obsidian = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#24262d",
        metalness: 0.35,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    [],
  );
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const led = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const chipLine = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);

  useEffect(() => {
    alu.color.set(pal.alu);
    aluInner.color.set(pal.aluDark);
    glow.color.set(pal.ember).multiplyScalar(scheme === "dark" ? 2.2 : 1.4);
    chipLine.color.set(pal.ember);
  }, [alu, aluInner, glow, chipLine, pal, scheme]);
  useEffect(
    () => () => [alu, aluInner, obsidian, glow, led, chipLine].forEach((m) => m.dispose()),
    [alu, aluInner, obsidian, glow, led, chipLine],
  );

  const particles = useMemo(() => {
    const n = lite ? 260 : 600;
    const seed = new Float32Array(n * 3);
    let s = 7;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < n; i++) {
      seed[i * 3] = rnd() * Math.PI * 2;
      seed[i * 3 + 1] = rnd();
      seed[i * 3 + 2] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
    const m = new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      uniforms: {
        uTime: { value: 0 },
        uFlow: { value: 0.3 },
        uY: { value: 0 },
        uSize: { value: 9 },
        uColor: { value: new THREE.Color() },
      },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    return { g, m };
  }, [lite]);
  useEffect(() => () => (particles.g.dispose(), particles.m.dispose()), [particles]);
  useEffect(() => {
    particles.m.uniforms.uColor.value.set(pal.ember);
    particles.m.blending = scheme === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending;
    particles.m.uniforms.uSize.value = scheme === "dark" ? 9 : 8;
    particles.m.needsUpdate = true;
  }, [particles, pal, scheme]);

  const ledOff = useMemo(() => new THREE.Color(), []);
  const ledOn = useMemo(() => new THREE.Color(), []);
  useEffect(() => {
    ledOff.set(scheme === "dark" ? "#2a2b30" : "#9ea1a8");
    ledOn.set(pal.ember).multiplyScalar(1.6);
  }, [ledOff, ledOn, pal, scheme]);

  const chipAngles = [-0.62, -0.21, 0.21, 0.62];

  useFrame((state, dt) => {
    const target = drive?.current?.f ?? 0;
    cur.current = reduced ? target : THREE.MathUtils.damp(cur.current, target, 5, Math.min(dt, 0.05));
    const f = idle ? 0 : cur.current;
    const t = state.clock.elapsedTime;
    const g = root.current;
    if (!g) return;

    const open = idle ? 0 : window4(0.55, 1.15, 1.55, 2.05, f);
    const flow = idle ? 0.4 : 0.3 + smooth(1.7, 2.1, f) * 0.7 - smooth(2.6, 3.0, f) * 0.35;
    const gate = idle ? 0 : smooth(2.75, 3.1, f);
    const chips = idle ? 0 : smooth(3.35, 3.95, f);

    g.rotation.y = baseYaw + (reduced ? 0 : t * (idle ? 0 : 0.05)) + f * 0.18;
    g.rotation.x = tilt;

    if (capRef.current) {
      capRef.current.position.y = open * 1.05;
      capRef.current.rotation.x = -open * 0.1;
      capRef.current.rotation.z = open * 0.05;
    }
    if (ringRef.current) ringRef.current.position.y = open * 0.58;
    discRefs.current.forEach((d, i) => {
      if (d) d.position.y = -H + 0.09 + i * 0.026 + open * i * 0.1;
    });
    particles.m.uniforms.uTime.value = reduced ? 3.3 : t;
    particles.m.uniforms.uFlow.value = flow * (1 - open * 0.85);
    led.color.copy(ledOff).lerp(ledOn, gate);

    chipRefs.current.forEach((c, i) => {
      if (!c) return;
      const k = smooth(i * 0.12, 0.64 + i * 0.12, chips);
      const a = chipAngles[i] + Math.PI / 2 + g.rotation.y; // keep the fan facing the camera
      const r = lerp(0.2, 1.75, k);
      c.position.set(Math.cos(a) * r, -H + 0.035, Math.sin(a) * r);
      c.rotation.y = -a + Math.PI / 2;
      c.visible = k > 0.002;
      c.scale.setScalar(lerp(0.6, 1, k));
    });
  });

  return (
    <group ref={root} position={position} scale={scale}>
      <mesh geometry={geo.cup} material={alu} />
      {/* inner floor + walls read darker: a separate, rougher shell just inside */}
      <mesh position-y={-H + 0.071} rotation-x={-Math.PI / 2} material={aluInner}>
        <circleGeometry args={[R - 0.071, seg]} />
      </mesh>
      <group ref={capRef}>
        <mesh geometry={geo.cap} material={alu} />
        <mesh position={[0, H + 0.0005, 0.8]} rotation-x={-Math.PI / 2} material={led}>
          <circleGeometry args={[0.03, 24]} />
        </mesh>
        <object3D name="anchor:tracker-led" position={[0, H, 0.8]} />
        <object3D name="anchor:tracker-cap" position={[R * 0.7, H, R * 0.7]} />
      </group>
      <group ref={ringRef}>
        <mesh geometry={geo.ring} material={aluInner} />
        <mesh geometry={geo.band} material={glow} />
        <object3D name="anchor:tracker-ring" position={[0.66, 0, 0.66]} />
      </group>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(el) => void (discRefs.current[i] = el)}
          geometry={geo.disc}
          material={obsidian}
          position-y={-H + 0.09 + i * 0.026}
        />
      ))}
      <object3D name="anchor:tracker-discs" position={[-0.74, -0.06, 0.1]} />
      <object3D name="anchor:tracker-slot" position={[R * 0.74, 0, R * 0.674]} />
      <points geometry={particles.g} material={particles.m} frustumCulled={false} />
      <object3D name="anchor:tracker-counts" position={[0.15, 0, 1.6]} />
      {chipAngles.map((_, i) => (
        <group key={i} ref={(el) => void (chipRefs.current[i] = el)} visible={false}>
          <RoundedBox args={[0.46, 0.07, 0.3]} radius={0.025} smoothness={3} material={alu} />
          <mesh position={[0, 0.036, 0.09]} rotation-x={-Math.PI / 2} material={chipLine}>
            <planeGeometry args={[0.3, 0.012]} />
          </mesh>
          {i === 3 && <object3D name="anchor:tracker-chip" position={[0.23, 0.035, 0]} />}
        </group>
      ))}
    </group>
  );
}
