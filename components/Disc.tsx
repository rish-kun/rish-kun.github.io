"use client";

import { useEffect, useRef } from "react";

/**
 * The one bold shape. It sits under the headline (which inverts where the two
 * overlap) and leans a little toward a mouse pointer. Without a fine pointer,
 * or with reduced motion, it is a still shape.
 */
export default function Disc() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const disc = ref.current;
    const stage = disc?.parentElement;
    if (!disc || !stage) return;
    const allow =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!allow) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;

    const step = () => {
      x += (targetX - x) * 0.07;
      y += (targetY - y) * 0.07;
      disc.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.2 ? requestAnimationFrame(step) : 0;
    };

    const onMove = (event: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      const reach = box.width * 0.06;
      targetX = ((event.clientX - box.left) / box.width - 0.5) * 2 * reach;
      targetY = ((event.clientY - box.top) / box.height - 0.5) * 2 * reach;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(step);
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="disc-wrap" aria-hidden>
      <div ref={ref} className="disc" />
    </div>
  );
}
