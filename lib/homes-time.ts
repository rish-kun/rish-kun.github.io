"use client";

import { useEffect, useState } from "react";

export type CityTime = { text: string; pct: number };

/** Local time in a zone as "HH:MM" plus its position in the day (0–100). */
export function cityTime(date: Date, zone: string): CityTime {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { text: `${pad(h)}:${pad(m)}`, pct: ((h * 60 + m) / 1440) * 100 };
}

/**
 * The current time, or null before hydration (the page is static, so the
 * server never renders a time). Refreshes every 30 seconds.
 * `?static=HH:MM` (UTC) freezes it, for screenshots.
 */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const fixed = new URLSearchParams(window.location.search).get("static");
    const match = fixed?.match(/^(\d{1,2}):(\d{2})$/);
    if (match) {
      const id = requestAnimationFrame(() =>
        setNow(new Date(Date.UTC(2026, 0, 15, Number(match[1]), Number(match[2])))),
      );
      return () => cancelAnimationFrame(id);
    }
    const tick = () => setNow(new Date());
    const raf = requestAnimationFrame(tick);
    const id = window.setInterval(tick, 30_000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);
  return now;
}
