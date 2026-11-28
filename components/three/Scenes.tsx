"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import Crystal, { CRYSTAL_H, type Drive } from "./Crystal";
import Meter, { H as METER_H } from "./Meter";
import { CalloutProjector, PALETTE, Studio, type Scheme } from "./kit";

export type SceneProps = {
  active: boolean;
  scheme: Scheme;
  lite: boolean;
  reduced: boolean;
  drive?: React.RefObject<Drive>;
  calloutRoot?: React.RefObject<HTMLElement | null>;
  onReady?: () => void;
};

/** Shift the rendered image (not the camera) so objects can sit beside the copy. */
function Rig({
  target,
  shiftX = 0,
  shiftY = 0,
  parallax = 0,
  reduced,
}: {
  target: [number, number, number];
  shiftX?: number;
  shiftY?: number;
  parallax?: number;
  reduced: boolean;
}) {
  const { camera, size } = useThree();
  const home = useRef<THREE.Vector3 | null>(null);
  const look = useRef(new THREE.Vector3(...target));
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.setViewOffset(size.width, size.height, -size.width * shiftX, -size.height * shiftY, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [camera, size, shiftX, shiftY]);

  useEffect(() => {
    if (!parallax || reduced) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax, reduced]);

  useFrame((_, dt) => {
    if (!home.current) home.current = camera.position.clone();
    look.current.set(...target);
    if (parallax && !reduced) {
      const k = Math.min(dt, 0.05);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, home.current.x + pointer.current.x * parallax, 3, k);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, home.current.y - pointer.current.y * parallax * 0.4, 3, k);
    }
    camera.lookAt(look.current);
  });
  return null;
}

function Ready({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    // wait one more frame so the first real image is on screen
    requestAnimationFrame(() => onReady?.());
  });
  return null;
}

function Shell({
  active,
  lite,
  camera,
  children,
}: {
  active: boolean;
  lite: boolean;
  camera: { position: [number, number, number]; fov: number };
  children: React.ReactNode;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={lite ? [1, 1.5] : [1, 2]}
      camera={{ position: camera.position, fov: camera.fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
      }}
      aria-hidden
      tabIndex={-1}
    >
      {children}
    </Canvas>
  );
}

/* --------------------------------- hero still life --------------------------------- */

export function HeroScene({ active, scheme, lite, reduced, onReady, narrow }: SceneProps & { narrow: boolean }) {
  const pal = PALETTE[scheme];
  const floor = -0.62;
  return (
    <Shell active={active} lite={lite} camera={narrow ? { position: [0, 2.4, 9.2], fov: 32 } : { position: [0, 1.7, 9.4], fov: 26 }}>
      <Rig target={[0, -0.05, 0]} shiftY={narrow ? 0.17 : 0.19} parallax={0.35} reduced={reduced} />
      <Studio pal={pal} lite={lite} shadowY={floor} shadowScale={12} shadowFrames={1} spotRadius={narrow ? 0.2 : 0.24} />
      {narrow ? (
        <>
          <Crystal pal={pal} scheme={scheme} lite reduced={reduced} idle position={[-0.25, floor + (CRYSTAL_H / 2) * 0.72, -0.9]} scale={0.72} baseYaw={-0.5} />
          <Meter pal={pal} scheme={scheme} lite reduced={reduced} idle position={[0.32, floor + METER_H * 0.78, 1.15]} scale={0.78} baseYaw={0.4} />
        </>
      ) : (
        <>
          <Crystal pal={pal} scheme={scheme} lite={lite} reduced={reduced} idle position={[-1.25, floor + CRYSTAL_H / 2, -0.15]} baseYaw={-0.52} />
          <Meter pal={pal} scheme={scheme} lite={lite} reduced={reduced} idle position={[1.6, floor + METER_H * 0.9, 0.45]} scale={0.9} baseYaw={0.4} />
        </>
      )}
      <Ready onReady={onReady} />
    </Shell>
  );
}

/* ----------------------------------- flagships ----------------------------------- */

function Adaptive() {
  const setDpr = useThree((s) => s.setDpr);
  return (
    <PerformanceMonitor
      onDecline={() => setDpr(1)}
      flipflops={2}
    />
  );
}

export function CacheScene({ active, scheme, lite, reduced, drive, calloutRoot, onReady, narrow }: SceneProps & { narrow: boolean }) {
  const pal = PALETTE[scheme];
  const floor = -1.05;
  return (
    <Shell active={active} lite={lite} camera={narrow ? { position: [0, 2.2, 10.4], fov: 40 } : { position: [0, 1.6, 8.8], fov: 30 }}>
      <Rig target={[0, 0.3, 0]} shiftX={narrow ? 0 : 0.15} shiftY={narrow ? -0.17 : 0} reduced={reduced} />
      <Studio pal={pal} lite={lite} shadowY={floor} shadowScale={10} shadowOpacity={0.42} spotRadius={0.2} />
      <Crystal drive={drive} pal={pal} scheme={scheme} lite={lite} reduced={reduced} position={[0, 0, 0]} baseYaw={-0.62} />
      {calloutRoot && <CalloutProjector root={calloutRoot} />}
      <Adaptive />
      <Ready onReady={onReady} />
    </Shell>
  );
}

export function TrackerScene({ active, scheme, lite, reduced, drive, calloutRoot, onReady, narrow }: SceneProps & { narrow: boolean }) {
  const pal = PALETTE[scheme];
  const floor = -METER_H;
  return (
    <Shell active={active} lite={lite} camera={narrow ? { position: [0, 4, 8.8], fov: 40 } : { position: [0, 2.6, 7.8], fov: 30 }}>
      <Rig target={[0, 0.25, 0]} shiftX={narrow ? 0 : 0.15} shiftY={narrow ? -0.17 : 0} reduced={reduced} />
      <Studio pal={pal} lite={lite} shadowY={floor} shadowScale={8} shadowOpacity={0.6} spotRadius={0.2} />
      <Meter drive={drive} pal={pal} scheme={scheme} lite={lite} reduced={reduced} baseYaw={0.4} />
      {calloutRoot && <CalloutProjector root={calloutRoot} />}
      <Adaptive />
      <Ready onReady={onReady} />
    </Shell>
  );
}
