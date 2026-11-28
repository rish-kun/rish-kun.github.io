"use client";

import { useEffect, useState } from "react";

function format(timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(new Date());
}

/**
 * The current time in a city, live. The server renders a placeholder of the
 * same width (the page is static, so a baked-in time would be wrong); the
 * real time appears on mount and then ticks on each minute boundary.
 */
export function Clock({ timeZone, city }: { timeZone: string; city: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(format(timeZone));
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    // Timers are throttled in background tabs; catch up when the tab returns.
    const onVisible = () => {
      if (document.visibilityState === "visible") setTime(format(timeZone));
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [timeZone]);

  return (
    <time className="clock" aria-label={time ? `${time} in ${city}` : undefined} suppressHydrationWarning>
      {time ?? "––:––"}
    </time>
  );
}
