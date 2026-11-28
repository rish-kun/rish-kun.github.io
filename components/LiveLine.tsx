"use client";

import { useEffect, useState } from "react";
import { site } from "@/content";

function ago(from: number, now: number) {
  const minutes = Math.max(1, Math.round((now - from) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

const pilaniTime = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(date);

/** Local time in Pilani and the latest public push. Both are optional extras. */
export default function LiveLine() {
  const [now, setNow] = useState<Date | null>(null);
  const [lastPush, setLastPush] = useState<number | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(site.eventsUrl, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((events: unknown) => {
        if (!Array.isArray(events)) return;
        const push = events.find((event) => event?.type === "PushEvent" && event?.public !== false);
        const time = push ? Date.parse(push.created_at) : NaN;
        if (Number.isFinite(time)) setLastPush(time);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <p className="mono flex min-h-5 flex-wrap items-center gap-x-2 text-[0.8125rem] leading-5 text-muted">
      <span aria-hidden className="inline-block h-2 w-2 flex-none bg-accent" />
      <span>Pilani, India{now ? " ·" : ""}</span>
      {now && (
        <span>
          {pilaniTime(now)} local{lastPush ? " ·" : ""}
        </span>
      )}
      {now && lastPush && <span>last push {ago(lastPush, now.getTime())}</span>}
    </p>
  );
}
