"use client";

import { useEffect, useState } from "react";

type Clock = { place: string; timeZone: string };

const fmt = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });

/**
 * Live local times, e.g. Pilani 19:48 / Tokyo 23:18. Rendered empty on the
 * server (the build has no "now") and filled on mount; widths are fixed by
 * tabular figures so nothing shifts.
 */
export function Clocks({ clocks }: { clocks: readonly Clock[] }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      // Tick on the minute boundary, not every second.
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, 60_000 - (Date.now() % 60_000) + 50);
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  return (
    <dl className="clocks mono" aria-label="Local time">
      {clocks.map((c) => (
        <div key={c.place} className="contents">
          <dt>{c.place}</dt>
          <dd className="tick" style={{ opacity: now ? 1 : 0 }}>
            {now ? <time dateTime={now.toISOString()}>{fmt(c.timeZone).format(now)}</time> : "00:00"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
