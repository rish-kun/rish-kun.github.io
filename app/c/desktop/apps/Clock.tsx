"use client";

import { useEffect, useState } from "react";

export function useNow(on: boolean) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (!on) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, [on]);
  return now;
}

export function fmtTime(d: Date, timeZone: string, seconds = false) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds ? { second: "2-digit" } : {}),
    hour12: false,
  }).format(d);
}

function hourIn(d: Date, timeZone: string) {
  const [h, m] = fmtTime(d, timeZone).split(":").map(Number);
  return h + m / 60;
}

const CITIES = [
  { name: "Tokyo", tz: "Asia/Tokyo", note: "home" },
  { name: "Pilani", tz: "Asia/Kolkata", note: "campus" },
];

export default function Clock({ now }: { now: Date | null }) {
  if (!now) return <div className="dk-clock" />;
  return (
    <div className="dk-clock">
      {CITIES.map((c) => {
        const h = hourIn(now, c.tz);
        const day = h >= 6 && h < 18.5;
        // Position of the sun or moon along a small arc.
        const t = day ? (h - 6) / 12.5 : ((h + 24 - 18.5) % 24) / 11.5;
        const x = 6 + t * 44;
        const y = 22 - Math.sin(t * Math.PI) * 16;
        return (
          <div className="dk-city-row" key={c.name} data-day={day}>
            <svg viewBox="0 0 56 28" aria-hidden>
              <path d="M4 24 Q28 -6 52 24" />
              <circle cx={x} cy={y} r="4.2" />
            </svg>
            <div>
              <p className="dk-city-name">
                {c.name} <span>{c.note}</span>
              </p>
              <p className="dk-city-date">
                {new Intl.DateTimeFormat("en-GB", { timeZone: c.tz, weekday: "short", day: "numeric", month: "short" }).format(now)}
              </p>
            </div>
            <time>{fmtTime(now, c.tz, true)}</time>
          </div>
        );
      })}
      <p className="dk-clock-foot">Tokyo is 3h 30m ahead</p>
    </div>
  );
}
