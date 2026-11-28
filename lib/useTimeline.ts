"use client";

import { useEffect, useState } from "react";
import { FALLBACK, loadTimeline, type Timeline } from "./timeline";

/** Renders with the bundled snapshot first, then swaps in the live file. */
export function useTimeline(): { data: Timeline; live: boolean } {
  const [state, setState] = useState<{ data: Timeline; live: boolean }>({
    data: FALLBACK,
    live: false,
  });
  useEffect(() => {
    let alive = true;
    loadTimeline().then((t) => {
      if (alive && t && t.months.length > 0) setState({ data: t, live: true });
    });
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
