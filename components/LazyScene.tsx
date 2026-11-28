"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Drive } from "./three/Crystal";
import { isLiteDevice, useReducedMotion, useScheme } from "./three/kit";

const HeroScene = dynamic(() => import("./three/Scenes").then((m) => m.HeroScene), { ssr: false });
const CacheScene = dynamic(() => import("./three/Scenes").then((m) => m.CacheScene), { ssr: false });
const TrackerScene = dynamic(() => import("./three/Scenes").then((m) => m.TrackerScene), { ssr: false });

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Mounts a WebGL scene only when its box is near the viewport, pauses the
 * render loop when it scrolls away, and unmounts it when it's far away so
 * phones never hold more than one or two GL contexts. Until the first frame
 * lands, the designed CSS still life (`fallback`) shows instead.
 */
export default function LazyScene({
  kind,
  drive,
  calloutRoot,
  fallback,
  className,
}: {
  kind: "hero" | "cache" | "tracker";
  drive?: React.RefObject<Drive>;
  calloutRoot?: React.RefObject<HTMLElement | null>;
  fallback: React.ReactNode;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [env, setEnv] = useState<{ lite: boolean; narrow: boolean; gl: boolean } | null>(null);
  const scheme = useScheme();
  const reduced = useReducedMotion();

  useEffect(() => {
    const read = () =>
      setEnv({ lite: isLiteDevice(), narrow: window.matchMedia("(max-width: 760px)").matches, gl: webglOK() });
    read();
    const mq = window.matchMedia("(max-width: 760px)");
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || !env?.gl) return;
    const near = new IntersectionObserver(([e]) => setMounted(e.isIntersecting), {
      rootMargin: "120% 0px 120% 0px",
    });
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "10% 0px 10% 0px" });
    near.observe(el);
    vis.observe(el);
    return () => {
      near.disconnect();
      vis.disconnect();
    };
  }, [env?.gl]);

  useEffect(() => {
    if (!mounted) setReady(false);
  }, [mounted]);

  // Re-key on scheme so materials, blending and the env map rebuild cleanly.
  const key = env ? `${scheme}-${env.lite}-${env.narrow}` : "";
  const common = env
    ? {
        active,
        scheme,
        lite: env.lite,
        narrow: env.narrow,
        reduced,
        drive,
        calloutRoot,
        onReady: () => setReady(true),
      }
    : null;

  return (
    <div ref={box} className={`scene ${className ?? ""}`} data-ready={ready ? "" : undefined}>
      <div className="scene-fallback" aria-hidden>
        {fallback}
      </div>
      {mounted && common && (
        <div className="scene-gl">
          {kind === "hero" && <HeroScene key={key} {...common} />}
          {kind === "cache" && <CacheScene key={key} {...common} />}
          {kind === "tracker" && <TrackerScene key={key} {...common} />}
        </div>
      )}
    </div>
  );
}
