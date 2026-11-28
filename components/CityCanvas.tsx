"use client";

import { useEffect, useRef, useState } from "react";
import type { City, CityMode, CityPalette, CityView, RGB } from "@/lib/city-gl";
import type { CityMonth } from "@/lib/timeline";

export type CityLabel = { month: number; text: string; strong?: boolean };

type Props = {
  mode: CityMode;
  months: CityMonth[] | null;
  view: Partial<CityView>;
  paused?: boolean;
  labels?: CityLabel[];
  onPick?: (month: number) => void;
  onHover?: (month: number) => void;
  /** Reports whether the WebGL view is actually on screen. */
  onReady?: (ready: boolean) => void;
  className?: string;
};

function readColor(style: CSSStyleDeclaration, name: string): RGB {
  const value = style.getPropertyValue(name).trim().replace("#", "");
  const hex = value.length === 3 ? value.replace(/(.)/g, "$1$1") : value;
  const n = parseInt(hex, 16);
  if (hex.length !== 6 || Number.isNaN(n)) return [0.5, 0.5, 0.5];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function readPalette(element: Element): CityPalette {
  const style = getComputedStyle(element);
  return {
    series: [
      readColor(style, "--series-other"),
      ...Array.from({ length: 8 }, (_, i) => readColor(style, `--series-${i + 1}`)),
    ],
    ground: readColor(style, "--city-ground"),
    mono: readColor(style, "--city-mono"),
    accent: readColor(style, "--city-accent"),
    additive: style.getPropertyValue("--city-blend").trim() === "additive",
  };
}

/**
 * The WebGL city. Nothing here is needed to read the page: the renderer is a
 * separate chunk that loads only once the canvas is near the viewport, it
 * stops drawing when scrolled away or when the tab is hidden, and under
 * reduced motion it draws single still frames. Until it is ready (or if WebGL
 * is missing) the static poster underneath stays visible.
 */
export default function CityCanvas({
  mode,
  months,
  view,
  paused = false,
  labels,
  onPick,
  onHover,
  onReady,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cityRef = useRef<City | null>(null);
  const labelsRef = useRef<CityLabel[]>([]);
  const handlers = useRef({ onPick, onHover, onReady });
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    handlers.current = { onPick, onHover, onReady };
    labelsRef.current = labels ?? [];
  });

  // Load the renderer only when the canvas is about to be seen.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!near || !months || !wrap || !canvas) return;
    let city: City | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    const placeLabels = () => {
      if (!city) return;
      const list = labelsRef.current;
      labelRefs.current.forEach((node, i) => {
        if (!node) return;
        const anchor = list[i] ? city!.labelAnchor(list[i].month) : null;
        if (!anchor) {
          node.style.opacity = "0";
          return;
        }
        node.style.opacity = "1";
        node.style.transform = `translate(${anchor.x.toFixed(1)}px, ${anchor.y.toFixed(1)}px) translate(-50%, 0)`;
      });
    };

    import("@/lib/city-gl")
      .then(({ City }) => {
        if (cancelled) return;
        city = new City(canvas, mode);
        cityRef.current = city;
        city.onRender = placeLabels;
        city.setPalette(readPalette(wrap));
        city.setData(months);
        city.setView(view);
        city.setPaused(paused);
        city.resize();

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const scheme = window.matchMedia("(prefers-color-scheme: dark)");
        const onMotion = () => city?.setReducedMotion(motion.matches);
        const onScheme = () => city?.setPalette(readPalette(wrap));
        onMotion();
        motion.addEventListener("change", onMotion);
        scheme.addEventListener("change", onScheme);
        cleanups.push(() => motion.removeEventListener("change", onMotion));
        cleanups.push(() => scheme.removeEventListener("change", onScheme));

        const resize = new ResizeObserver(() => city?.resize());
        resize.observe(wrap);
        cleanups.push(() => resize.disconnect());

        // Draw only while on screen and while the tab is in front.
        let onScreen = false;
        const sync = () => city?.setVisible(onScreen && !document.hidden);
        const seen = new IntersectionObserver((entries) => {
          onScreen = entries[entries.length - 1].isIntersecting;
          sync();
        });
        seen.observe(wrap);
        document.addEventListener("visibilitychange", sync);
        cleanups.push(() => seen.disconnect());
        cleanups.push(() => document.removeEventListener("visibilitychange", sync));

        if (mode === "ambient") {
          // The hero copy sits on top of the canvas, so listen on the window.
          const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse" || !onScreen) return;
            const rect = wrap.getBoundingClientRect();
            city?.setPointer(
              ((event.clientX - rect.left) / rect.width) * 2 - 1,
              ((event.clientY - rect.top) / rect.height) * 2 - 1
            );
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        }

        const lost = (event: Event) => {
          event.preventDefault();
          setReady(false);
          handlers.current.onReady?.(false);
        };
        canvas.addEventListener("webglcontextlost", lost);
        cleanups.push(() => canvas.removeEventListener("webglcontextlost", lost));

        setReady(true);
        handlers.current.onReady?.(true);
      })
      .catch(() => {
        // No WebGL: the poster stays.
      });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      city?.destroy();
      cityRef.current = null;
      setReady(false);
    };
    // The view and pause state are pushed by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, months, mode]);

  const { from, active, hover, highlight, mono, follow } = view;
  useEffect(() => {
    cityRef.current?.setView({ from, active, hover, highlight, mono, follow });
  }, [from, active, hover, highlight, mono, follow, ready]);

  useEffect(() => {
    cityRef.current?.setPaused(paused);
  }, [paused, ready]);

  // Pointer: parallax in the hero, drag-to-orbit and pick in the timeline.
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const local = (event: React.PointerEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, rect };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const city = cityRef.current;
    if (!city) return;
    if (mode === "ambient") return;
    const { x, y } = local(event);
    if (drag.current) {
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      drag.current.x = event.clientX;
      drag.current.y = event.clientY;
      drag.current.moved += Math.abs(dx) + Math.abs(dy);
      city.orbit(-dx * 0.006, dy * 0.004);
    } else if (event.pointerType === "mouse") {
      handlers.current.onHover?.(city.pick(x, y));
    }
  };

  const explore = mode === "explore";

  return (
    <div
      ref={wrapRef}
      className={`city ${ready ? "is-ready" : ""} ${className ?? ""}`}
      onPointerMove={explore ? onPointerMove : undefined}
      onPointerDown={
        explore
          ? (event) => {
              drag.current = { x: event.clientX, y: event.clientY, moved: 0 };
              event.currentTarget.setPointerCapture(event.pointerId);
            }
          : undefined
      }
      onPointerUp={
        explore
          ? (event) => {
              const state = drag.current;
              drag.current = null;
              if (state && state.moved < 6 && cityRef.current) {
                const { x, y } = local(event);
                const month = cityRef.current.pick(x, y);
                if (month >= 0) handlers.current.onPick?.(month);
              }
            }
          : undefined
      }
      onPointerCancel={explore ? () => (drag.current = null) : undefined}
      onPointerLeave={explore ? () => handlers.current.onHover?.(-1) : undefined}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      {labels && (
        <div className="city-labels" aria-hidden="true">
          {labels.map((label, i) => (
            <span
              key={`${label.month}-${label.text}`}
              ref={(node) => {
                labelRefs.current[i] = node;
              }}
              className={label.strong ? "is-strong" : undefined}
            >
              {label.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
