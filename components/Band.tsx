"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A full-width tinted section. It marks itself `data-seen` the first time it
 * scrolls into view (entrances), `data-live` while it is on screen (loops only
 * run then), and exposes scroll progress as `--p` for a slight drift.
 */
export default function Band({
  id,
  className,
  labelledBy,
  children,
}: {
  id: string;
  className: string;
  labelledBy: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      node.setAttribute("data-seen", "");
      return;
    }

    let visible = false;
    let frame = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const drift = () => {
      frame = 0;
      if (!visible || still.matches) return;
      const box = node.getBoundingClientRect();
      const progress = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
      node.style.setProperty("--p", Math.max(-1, Math.min(1, progress)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(drift);
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.setAttribute("data-seen", "");
          seen.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    const live = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      node.toggleAttribute("data-live", visible);
      if (visible) drift();
    });

    seen.observe(node);
    live.observe(node);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      seen.disconnect();
      live.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} id={id} aria-labelledby={labelledBy} className={`band ${className}`}>
      {children}
    </section>
  );
}
