"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { useEffect, useMemo, useRef, type ComponentRef, type RefObject } from "react";
import type { Timeline } from "@/lib/timeline";
import { PLACES } from "./content";
import { buildWorld } from "./world/build";
import { Kit } from "./world/kit";
import { WATER_Y, groveSpot } from "./world/map";
import * as S from "./world/shaders";

export type SceneProps = {
  sel: string | null;
  night: boolean;
  reduced: boolean;
  active: boolean;
  phone: boolean;
  timeline: Timeline;
  fullHistory: boolean;
  month: number | null;
  shiftX: number;
  shiftY: number;
  pins: RefObject<Record<string, HTMLElement | null>>;
  tip: RefObject<HTMLDivElement | null>;
  onSelect: (id: string | null) => void;
  onMonth: (i: number | null) => void;
  onReady: () => void;
  onInteract: () => void;
};

const SUN = new THREE.Vector3(0.72, 0.5, 0.34).normalize();

const PAL: Record<string, [string, string]> = {
  zenith: ["#3b8ddc", "#050920"],
  mid: ["#8ccff0", "#161b4a"],
  horizon: ["#ffe2bc", "#4a3f7c"],
  sunCol: ["#fff0cf", "#cdd8ff"],
  cloudLit: ["#fffaf3", "#6067ab"],
  cloudShade: ["#bfb3de", "#22254f"],
  deep: ["#167aa8", "#071133"],
  shallow: ["#7ad2de", "#2a4386"],
  sunLight: ["#ffe6bd", "#8ea3ff"],
  hemiSky: ["#cfe8ff", "#3c4ca6"],
  hemiGround: ["#f2c79c", "#251c48"],
  bird: ["#3b3552", "#0c0e26"],
  beam: ["#fff2c0", "#ffe9a6"],
  fallA: ["#8ed6ea", "#3b59a6"],
  fallB: ["#ffffff", "#bccaff"],
  petal: ["#ffc2d6", "#a985b4"],
};

type Pose = { look: number[]; az: number; el: number; dist: number };

function posOf(p: Pose, out = new THREE.Vector3()) {
  const el = (p.el * Math.PI) / 180;
  return out.set(
    p.look[0] + p.dist * Math.sin(p.az) * Math.cos(el),
    p.look[1] + p.dist * Math.sin(el),
    p.look[2] + p.dist * Math.cos(p.az) * Math.cos(el),
  );
}

function homePose(aspect: number): Pose {
  if (aspect < 0.9) return { look: [3, 0, 6], az: 0.5, el: 25, dist: 168 };
  return { look: [1, 1, 5], az: 0.14, el: 14, dist: 108 * Math.max(1, 1.7 / aspect) ** 0.85 };
}

function shader(vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: THREE.ShaderMaterialParameters = {}) {
  return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...extra });
}

function treeGeometry() {
  const k = new Kit(5);
  k.cyl(0.07, 0.05, 0.6, 6, 0, 0, 0, 0x8a6a52);
  k.ball(0.44, 0, 0.92, 0, 0xcfcfcf, { top: 0xffffff, sy: 0.92 });
  k.ball(0.3, 0.26, 0.7, 0.1, 0xc4c4c4, { top: 0xffffff });
  k.ball(0.26, -0.22, 0.74, -0.14, 0xc4c4c4, { top: 0xffffff });
  return k.geometry("solid");
}

const MAX_TREES = 132;

function World(p: SceneProps) {
  const { camera, gl, size, invalidate, scene } = useThree();
  const W = useMemo(() => buildWorld(p.phone), [p.phone]);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);

  const kit = useMemo(() => {
    const cols: Record<string, { c: THREE.Color; a: THREE.Color; b: THREE.Color }> = {};
    for (const key of Object.keys(PAL)) cols[key] = { c: new THREE.Color(PAL[key][0]), a: new THREE.Color(PAL[key][0]), b: new THREE.Color(PAL[key][1]) };
    const U = {
      uTime: { value: 0 },
      uNight: { value: 0 },
      uFogNear: { value: 100 },
      uFogFar: { value: 500 },
      uFogColor: { value: cols.horizon.c },
      uSun: { value: SUN },
      uPx: { value: 800 },
      uMax: { value: 160 },
      uBeam: { value: 0 },
    };
    const fogU = { uFogNear: U.uFogNear, uFogFar: U.uFogFar, uFogColor: U.uFogColor };
    const solid = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sky = shader(S.skyVert, S.skyFrag, {
      uZenith: { value: cols.zenith.c },
      uMid: { value: cols.mid.c },
      uHorizon: { value: cols.horizon.c },
      uSunCol: { value: cols.sunCol.c },
      uCloudLit: { value: cols.cloudLit.c },
      uCloudShade: { value: cols.cloudShade.c },
      uSun: U.uSun,
      uTime: U.uTime,
      uNight: U.uNight,
    }, { side: THREE.BackSide, depthWrite: false });
    const water = shader(S.waterVert, S.waterFrag, {
      uDeep: { value: cols.deep.c },
      uShallow: { value: cols.shallow.c },
      uHorizon: { value: cols.horizon.c },
      uSunCol: { value: cols.sunCol.c },
      uSun: U.uSun,
      uTime: U.uTime,
      uNight: U.uNight,
      uIsles: { value: W.isleShadows.map((s) => new THREE.Vector4(s[0], s[1], s[2], s[3])) },
    });
    const glow = shader(S.glowVert, S.glowFrag, { ...fogU, uNight: U.uNight, uGlass: { value: new THREE.Color("#2b3757") } });
    const vec = shader(S.vecVert, S.vecFrag, { ...fogU, uNight: U.uNight, uBeam: U.uBeam, uCenter: { value: W.lightCenter } });
    const add = { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true };
    const sprite = shader(S.spriteVert, S.spriteFrag, { uPx: U.uPx, uTime: U.uTime, uNight: U.uNight, uMax: U.uMax }, add);
    const beam = shader(S.beamVert, S.beamFrag, { uNight: U.uNight, uColor: { value: cols.beam.c } }, { ...add, side: THREE.DoubleSide });
    const fall = shader(
      S.fallVert,
      S.fallFrag,
      { ...fogU, uTime: U.uTime, uNight: U.uNight, uH: { value: W.falls[0].h }, uA: { value: cols.fallA.c }, uB: { value: cols.fallB.c } },
      { transparent: true, depthWrite: false, side: THREE.DoubleSide },
    );
    const cloud = shader(S.cloudVert, S.cloudFrag, { ...fogU, uCloudLit: { value: cols.cloudLit.c }, uCloudShade: { value: cols.cloudShade.c }, uSun: U.uSun });
    const bird = shader(S.birdVert, S.birdFrag, { uTime: U.uTime, uColor: { value: cols.bird.c } }, { side: THREE.DoubleSide });
    const petal = shader(S.petalVert, S.petalFrag, { uTime: U.uTime, uPx: U.uPx, uColor: { value: cols.petal.c } }, { transparent: true, depthWrite: false });
    const envelope = new THREE.MeshLambertMaterial({ color: "#fffdf6" });
    const packet = new THREE.MeshBasicMaterial({ color: "#ffffff" });

    // geometry for the little animated bits
    const beamGeo = new THREE.CylinderGeometry(0.25, 2.5, 19, 24, 1, true).translate(0, -9.5, 0).rotateZ(Math.PI / 2);
    const fallGeo = new THREE.PlaneGeometry(W.falls[0].w, W.falls[0].h, 1, 1).translate(0, -W.falls[0].h / 2, 0);
    const rnd = (() => {
      let s = 9;
      return () => ((s = (s * 16807) % 2147483647) / 2147483647);
    })();
    const birdGeo = new THREE.BufferGeometry();
    {
      const pos: number[] = [];
      const seed: number[] = [];
      for (let i = 0; i < 9; i++) {
        const sd = [rnd(), rnd(), rnd()];
        const tri = [0, 0, 0.36, 0, 0, -0.18, -1.05, 0, -0.06, 0, 0, 0.36, 1.05, 0, -0.06, 0, 0, -0.18];
        pos.push(...tri);
        for (let v = 0; v < 6; v++) seed.push(...sd);
      }
      birdGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      birdGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 3));
    }
    const petalGeo = new THREE.BufferGeometry();
    {
      const n = 70;
      const pos: number[] = [];
      const seed: number[] = [];
      for (let i = 0; i < n; i++) {
        pos.push(W.petals.x + (rnd() - 0.5) * 3.4, W.petals.y + 0.6 + rnd() * 1.0, W.petals.z + (rnd() - 0.5) * 3.0);
        seed.push(rnd(), rnd(), rnd());
      }
      petalGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      petalGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 3));
    }
    const NP = 16;
    const packetGeo = new THREE.BufferGeometry();
    {
      const col: number[] = [];
      const misc: number[] = [];
      const a = new THREE.Color("#5fe0d0");
      const b = new THREE.Color("#ffc266");
      for (let i = 0; i < NP; i++) {
        const c = i % 2 ? a : b;
        col.push(c.r, c.g, c.b);
        misc.push(1.9, i * 1.7, 0.5);
      }
      packetGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
      packetGeo.setAttribute("aCol", new THREE.Float32BufferAttribute(col, 3));
      packetGeo.setAttribute("aMisc", new THREE.Float32BufferAttribute(misc, 3));
    }
    return {
      cols, U, solid, sky, water, glow, vec, sprite, beam, fall, cloud, bird, petal, envelope, packet,
      beamGeo, fallGeo, birdGeo, petalGeo, packetGeo, NP,
      tree: treeGeometry(),
      envGeo: new THREE.BoxGeometry(0.36, 0.035, 0.24),
      packetBox: new THREE.BoxGeometry(0.17, 0.17, 0.17),
    };
  }, [W]);

  const refs = useRef({
    night: p.night ? 1 : 0,
    t: 12,
    frame: 0,
    trainU: 0.02,
    shift: new THREE.Vector2(0, 0),
    applied: "",
    interacted: false,
    intro: true,
    tween: null as gsap.core.Tween | null,
    treeCur: new Float32Array(MAX_TREES),
    treeTarget: new Float32Array(MAX_TREES),
    treesDirty: true,
    hadSel: false,
    ready: false,
  });
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const trainRef = useRef<(THREE.Mesh | null)[]>([]);
  const cloudRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Group>(null);
  const ferrisRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const balloonRef = useRef<THREE.Group>(null);
  const envRef = useRef<THREE.InstancedMesh>(null);
  const packRef = useRef<THREE.InstancedMesh>(null);
  const treeRef = useRef<THREE.InstancedMesh>(null);

  const propsRef = useRef(p);
  propsRef.current = p;

  /* ---- camera flights ---- */
  const fly = (pose: Pose, dur: number) => {
    const c = controls.current;
    const r = refs.current;
    r.tween?.kill();
    const toPos = posOf(pose);
    const toLook = new THREE.Vector3(pose.look[0], pose.look[1], pose.look[2]);
    if (!c || dur <= 0) {
      camera.position.copy(toPos);
      if (c) {
        c.target.copy(toLook);
        c.update();
      } else camera.lookAt(toLook);
      invalidate();
      return;
    }
    const fromPos = camera.position.clone();
    const fromLook = c.target.clone();
    const lift = Math.min(12, fromPos.distanceTo(toPos) * 0.1);
    const st = { t: 0 };
    r.tween = gsap.to(st, {
      t: 1,
      duration: dur,
      ease: "power3.inOut",
      onUpdate() {
        camera.position.lerpVectors(fromPos, toPos, st.t);
        camera.position.y += Math.sin(Math.PI * st.t) * lift;
        c.target.lerpVectors(fromLook, toLook, st.t);
        c.update();
      },
      onComplete() {
        r.tween = null;
      },
    });
  };

  const aspect = size.width / size.height;
  const portrait = aspect < 0.9;

  useEffect(() => {
    const r = refs.current;
    const place = p.sel ? PLACES.find((x) => x.id === p.sel) : null;
    const first = r.frame === 0;
    if (place) {
      const pose: Pose = { look: place.look, ...place.view, dist: place.view.dist * (portrait ? 1.55 : 1) };
      const d = camera.position.distanceTo(posOf(pose));
      fly(pose, p.reduced || first ? 0 : 1.5 + Math.min(1.3, d / 70));
      r.hadSel = true;
      r.intro = false;
    } else if (r.hadSel) {
      r.hadSel = false;
      r.interacted = true;
      fly(homePose(aspect), p.reduced ? 0 : 2.2);
    } else if (first) {
      const home = homePose(aspect);
      if (p.reduced) fly(home, 0);
      else {
        fly({ ...home, dist: home.dist * 1.5, el: home.el + 12, az: home.az - 0.35 }, 0);
        r.intro = true;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.sel, portrait]);

  /* ---- static shadow map ---- */
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl, W]);

  /* ---- commit grove ---- */
  useEffect(() => {
    const r = refs.current;
    const months = p.timeline.months.slice(0, MAX_TREES);
    const max = Math.max(1, ...months.map((m) => m.total));
    const lo = new THREE.Color("#b4dc6e");
    const hi = new THREE.Color("#2c8a58");
    const peak = new THREE.Color("#f9a3c2");
    const c = new THREE.Color();
    const mesh = treeRef.current;
    months.forEach((m, i) => {
      const k = Math.sqrt(m.total / max);
      const base = m.total > 0 ? 0.55 + 2.3 * k : 0;
      const shown = p.fullHistory || i >= months.length - 8;
      r.treeTarget[i] = (shown ? base : base * 0.32) * (p.month === i ? 1.12 : 1);
      if (mesh) {
        if (m.total === max) c.copy(peak);
        else c.lerpColors(lo, hi, k);
        if (!shown) c.lerp(new THREE.Color("#cfe6a6"), 0.5);
        if (p.month === i) c.lerp(new THREE.Color("#ffffff"), 0.35);
        mesh.setColorAt(i, c);
      }
    });
    for (let i = months.length; i < MAX_TREES; i++) r.treeTarget[i] = 0;
    if (mesh?.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (p.reduced) r.treeCur.set(r.treeTarget);
    r.treesDirty = true;
    invalidate();
  }, [p.timeline, p.fullHistory, p.month, p.reduced, invalidate]);

  useEffect(() => {
    invalidate();
  }, [p.night, p.shiftX, p.shiftY, p.sel, invalidate]);

  useEffect(() => () => void refs.current.tween?.kill(), []);

  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e3 = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const v2 = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dtRaw) => {
    const r = refs.current;
    const pp = propsRef.current;
    const dt = Math.min(dtRaw, 0.05);
    const c = controls.current;
    r.frame++;
    if (!pp.reduced) r.t += dt;
    const t = r.t;
    const { cols, U } = kit;

    // intro glide, then a slow idle sway
    if (r.intro && r.frame === 2 && !pp.reduced) {
      r.intro = false;
      fly(homePose(size.width / size.height), 3.4);
    }
    if (c && !r.tween && !r.interacted && !pp.sel && !pp.reduced && r.frame > 4) {
      const home = homePose(size.width / size.height);
      posOf({ ...home, az: home.az + Math.sin(t * 0.11) * 0.09 }, v);
      camera.position.lerp(v, 0.03);
      c.update();
    }

    // day <-> night
    const target = pp.night ? 1 : 0;
    r.night = pp.reduced ? target : r.night + (target - r.night) * Math.min(1, dt * 2.2);
    if (Math.abs(target - r.night) < 0.002) r.night = target;
    const n = r.night;
    for (const key in cols) cols[key].c.lerpColors(cols[key].a, cols[key].b, n);
    U.uNight.value = n;
    U.uTime.value = t;
    if (sunRef.current) {
      sunRef.current.color.copy(cols.sunLight.c);
      sunRef.current.intensity = 2.55 + (0.8 - 2.55) * n;
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(cols.hemiSky.c);
      hemiRef.current.groundColor.copy(cols.hemiGround.c);
      hemiRef.current.intensity = 1.7 + (1.5 - 1.7) * n;
    }
    const d = c ? camera.position.distanceTo(c.target) : 100;
    const fog = scene.fog as THREE.Fog | null;
    U.uFogNear.value = d * 0.85 + 8;
    U.uFogFar.value = d * 0.85 + 430;
    if (fog) {
      fog.color.copy(cols.horizon.c);
      fog.near = U.uFogNear.value;
      fog.far = U.uFogFar.value;
    }
    const cam = camera as THREE.PerspectiveCamera;
    U.uPx.value = gl.domElement.height / (2 * Math.tan((cam.fov * Math.PI) / 360));
    U.uMax.value = 110 * gl.getPixelRatio();

    // keep the subject clear of the story card
    r.shift.x += (pp.shiftX - r.shift.x) * (pp.reduced ? 1 : 0.07);
    r.shift.y += (pp.shiftY - r.shift.y) * (pp.reduced ? 1 : 0.07);
    const key = `${size.width}|${size.height}|${r.shift.x.toFixed(1)}|${r.shift.y.toFixed(1)}`;
    if (key !== r.applied) {
      r.applied = key;
      cam.setViewOffset(size.width, size.height, r.shift.x, r.shift.y, size.width, size.height);
    }

    // train, slowing into the station
    let du = Math.abs(r.trainU - W.stationU);
    du = Math.min(du, 1 - du);
    const slow = 0.1 + 0.9 * THREE.MathUtils.smoothstep(du, 0.004, 0.05);
    r.trainU = (r.trainU + (dt * 3.4 * slow) / W.railLen) % 1;
    for (let i = 0; i < trainRef.current.length; i++) {
      const mesh = trainRef.current[i];
      if (!mesh) continue;
      const u = (r.trainU - (i * 1.66) / W.railLen + 1) % 1;
      W.curve.getPointAt(u, v);
      W.curve.getTangentAt(u, v2);
      mesh.position.set(v.x, v.y + 0.13, v.z);
      mesh.lookAt(v.x + v2.x, v.y + 0.13 + v2.y, v.z + v2.z);
    }
    // packets run the loop the other way
    const pos = kit.packetGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < kit.NP; i++) {
      const u = (((i / kit.NP + 0.37 * (i % 3) * 0.1 - (t * 7.5) / W.railLen) % 1) + 1) % 1;
      W.curve.getPointAt(u, v);
      pos.setXYZ(i, v.x, v.y + 0.42, v.z);
      if (packRef.current) {
        e3.set(t * 1.3 + i, t * 1.7 + i * 2, 0);
        m4.compose(v.setY(v.y + 0.42), q.setFromEuler(e3), sc.setScalar(1));
        packRef.current.setMatrixAt(i, m4);
      }
    }
    pos.needsUpdate = true;
    if (packRef.current) packRef.current.instanceMatrix.needsUpdate = true;

    // envelopes: the only thing that leaves a house
    if (envRef.current) {
      const ne = W.envelopes.length;
      for (let i = 0; i < ne * 2; i++) {
        const env = W.envelopes[i % ne];
        const s = (t * 0.13 + (i % ne) * 0.19 + (i >= ne ? 0.5 : 0)) % 1;
        const k = s * s * (3 - 2 * s);
        v.lerpVectors(env.from, env.to, k);
        v.y += Math.sin(Math.PI * k) * 2.3;
        e3.set(Math.sin(t * 3 + i) * 0.35, Math.atan2(env.to.x - env.from.x, env.to.z - env.from.z) + s * 6.283, 0.3);
        const grow = THREE.MathUtils.smoothstep(s, 0, 0.1) * (1 - THREE.MathUtils.smoothstep(s, 0.9, 1));
        m4.compose(v, q.setFromEuler(e3), sc.setScalar(grow));
        envRef.current.setMatrixAt(i, m4);
      }
      envRef.current.instanceMatrix.needsUpdate = true;
    }

    const beamA = t * 0.55;
    U.uBeam.value = beamA % 6.2831853;
    if (beamRef.current) beamRef.current.rotation.y = -beamA;
    if (ferrisRef.current) ferrisRef.current.rotation.z = t * 0.22;
    if (ringRef.current) ringRef.current.rotation.y = t * 0.6;
    if (balloonRef.current) {
      balloonRef.current.position.y = W.balloon.pos.y + Math.sin(t * 0.55) * 0.3;
      balloonRef.current.rotation.y = Math.sin(t * 0.21) * 0.4;
    }
    if (cloudRef.current) cloudRef.current.rotation.y = t * 0.0045;

    // trees grow toward their month's height
    if (treeRef.current && (r.treesDirty || r.frame < 3)) {
      let moving = false;
      const months = pp.timeline.months;
      for (let i = 0; i < MAX_TREES; i++) {
        const diff = r.treeTarget[i] - r.treeCur[i];
        if (Math.abs(diff) > 0.002) {
          r.treeCur[i] += diff * (pp.reduced ? 1 : Math.min(1, dt * 4));
          moving = true;
        } else r.treeCur[i] = r.treeTarget[i];
        const ym = months[i]?.month.split("-") ?? ["2020", "1"];
        const g = groveSpot(Number(ym[0]), Number(ym[1]));
        e3.set(0, i * 2.4, 0);
        m4.compose(v.set(g[0], g[1], g[2]), q.setFromEuler(e3), sc.setScalar(Math.max(r.treeCur[i], 0.0001)));
        treeRef.current.setMatrixAt(i, m4);
      }
      treeRef.current.instanceMatrix.needsUpdate = true;
      treeRef.current.computeBoundingSphere();
      gl.shadowMap.needsUpdate = true;
      r.treesDirty = moving;
      if (moving) invalidate();
    }
    if (r.frame < 4) gl.shadowMap.needsUpdate = true;

    // pins follow their landmarks
    const pins = pp.pins.current;
    if (pins) {
      const boxes: number[][] = [];
      for (const pl of PLACES) {
        const el = pins[pl.id];
        if (!el) continue;
        v.set(pl.anchor[0], pl.anchor[1], pl.anchor[2]).project(camera);
        const ok = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        if (!ok) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
          continue;
        }
        const x = (v.x * 0.5 + 0.5) * size.width;
        const y = (-v.y * 0.5 + 0.5) * size.height;
        el.style.visibility = "visible";
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        if (r.frame % 6 === 0) {
          const w = pl.name.length * 7.4 + 44;
          const box = [x - w / 2, y - 40, x + w / 2, y - 6];
          const sel = pp.sel === pl.id;
          const hit = !sel && boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
          el.dataset.lab = hit ? "0" : "1";
          if (!hit) boxes.push(box);
        }
      }
    }
    const tip = pp.tip.current;
    if (tip) {
      const mo = pp.month != null ? pp.timeline.months[pp.month] : null;
      if (mo) {
        const ym = mo.month.split("-");
        const g = groveSpot(Number(ym[0]), Number(ym[1]));
        v.set(g[0], g[1] + (r.treeCur[pp.month!] || 0.3) * 1.4 + 0.4, g[2]).project(camera);
        tip.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * size.width).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * size.height).toFixed(1)}px,0)`;
        tip.style.opacity = "1";
      } else tip.style.opacity = "0";
    }

    if (r.frame < 8) invalidate();
    if (!r.ready && r.frame >= 3) {
      r.ready = true;
      pp.onReady();
      if (typeof location !== "undefined" && location.search.includes("stats")) {
        const i = gl.info;
        console.log(`stats calls=${i.render.calls} tris=${i.render.triangles} geos=${i.memory.geometries} dpr=${gl.getPixelRatio()}`);
      }
    }
  });

  const over = (on: boolean) => {
    gl.domElement.style.cursor = on ? "pointer" : "";
  };
  const shadowSize = p.phone ? 1024 : 2048;

  return (
    <>
      <fog attach="fog" args={["#ffe2bc", 100, 520]} />
      <hemisphereLight ref={hemiRef} args={["#cfe8ff", "#f2c79c", 1.7]} />
      <directionalLight
        ref={sunRef}
        castShadow
        position={[SUN.x * 150, SUN.y * 150, SUN.z * 150]}
        intensity={2.55}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.06}
      >
        <orthographicCamera attach="shadow-camera" args={[-66, 66, 60, -60, 20, 330]} />
      </directionalLight>

      <mesh frustumCulled={false} renderOrder={10} material={kit.sky}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={WATER_Y} material={kit.water}>
        <planeGeometry args={[5000, 5000]} />
      </mesh>

      <mesh geometry={W.solid} material={kit.solid} castShadow receiveShadow />
      <mesh geometry={W.glow} material={kit.glow} />
      <mesh geometry={W.vectors} material={kit.vec} />
      <mesh ref={cloudRef} geometry={W.clouds} material={kit.cloud} />
      <points geometry={W.sprites} material={kit.sprite} />
      <points geometry={kit.packetGeo} material={kit.sprite} frustumCulled={false} />
      <points geometry={kit.petalGeo} material={kit.petal} />
      <mesh geometry={kit.birdGeo} material={kit.bird} frustumCulled={false} />
      <mesh geometry={kit.fallGeo} material={kit.fall} position={W.falls[0].pos} rotation-y={W.falls[0].ry} />

      <group ref={beamRef} position={W.beam}>
        <mesh geometry={kit.beamGeo} material={kit.beam} rotation-z={-0.13} />
      </group>
      <group position={W.ferris.pos} rotation-y={W.ferris.ry}>
        <group ref={ferrisRef}>
          <mesh geometry={W.ferris.solid} material={kit.solid} />
          <mesh geometry={W.ferris.glow} material={kit.glow} />
        </group>
      </group>
      <group ref={ringRef} position={W.ring.pos}>
        <mesh geometry={W.ring.solid} material={kit.solid} />
        <mesh geometry={W.ring.glow} material={kit.glow} />
      </group>
      <group ref={balloonRef} position={W.balloon.pos}>
        <mesh geometry={W.balloon.geo} material={kit.solid} />
      </group>
      {W.train.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            trainRef.current[i] = m;
          }}
          geometry={g}
          material={kit.solid}
        />
      ))}
      <instancedMesh ref={envRef} args={[kit.envGeo, kit.envelope, W.envelopes.length * 2]} frustumCulled={false} />
      <instancedMesh ref={packRef} args={[kit.packetBox, kit.packet, kit.NP]} frustumCulled={false} />
      <instancedMesh
        ref={treeRef}
        args={[kit.tree, kit.solid, MAX_TREES]}
        castShadow
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          if (e.instanceId != null && e.instanceId < p.timeline.months.length) {
            over(true);
            if (e.instanceId !== p.month) p.onMonth(e.instanceId);
          }
        }}
        onPointerOut={() => {
          over(false);
          p.onMonth(null);
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          if (p.sel !== "grove") p.onSelect("grove");
          if (e.instanceId != null) p.onMonth(e.instanceId);
        }}
      />

      {PLACES.filter((pl) => pl.hit > 0).map((pl) => (
        <mesh
          key={pl.id}
          position={pl.look as [number, number, number]}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            p.onSelect(pl.id);
          }}
          onPointerOver={() => over(true)}
          onPointerOut={() => over(false)}
        >
          <sphereGeometry args={[pl.hit, 10, 8]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      ))}

      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.55}
        zoomSpeed={0.8}
        panSpeed={0.7}
        minDistance={9}
        maxDistance={portrait ? 250 : 190}
        minPolarAngle={0.3}
        maxPolarAngle={1.5}
        screenSpacePanning={false}
        onStart={() => {
          const r = refs.current;
          r.tween?.kill();
          r.tween = null;
          r.interacted = true;
          r.intro = false;
          p.onInteract();
        }}
        onChange={() => {
          const c = controls.current;
          if (!c) return;
          c.target.x = THREE.MathUtils.clamp(c.target.x, -62, 62);
          c.target.y = THREE.MathUtils.clamp(c.target.y, -8, 18);
          c.target.z = THREE.MathUtils.clamp(c.target.z, -42, 52);
        }}
      />
    </>
  );
}

export default function Scene(p: SceneProps) {
  return (
    <Canvas
      flat
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={p.phone ? [1, 1.5] : [1, 1.75]}
      frameloop={p.reduced ? "demand" : p.active ? "always" : "never"}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 34, near: 1, far: 2400, position: [20, 60, 160] }}
      onPointerMissed={() => undefined}
    >
      <World {...p} />
    </Canvas>
  );
}
