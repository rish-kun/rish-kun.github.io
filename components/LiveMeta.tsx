"use client";

import { useEffect, useState } from "react";
import { content } from "@/content";

const pilaniTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function ago(from: number, now: number) {
  const minutes = Math.max(0, Math.round((now - from) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

/**
 * Margin telemetry: the time in Pilani, the latest public push and the build
 * revision. Every line is optional; anything that fails simply stays out.
 */
export default function LiveMeta() {
  const [now, setNow] = useState<number | null>(null);
  const [push, setPush] = useState<{ at: number; repo: string } | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(content.timeline.eventsUrl, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((events: unknown) => {
        if (!Array.isArray(events)) return;
        let latest: { at: number; repo: string } | null = null;
        for (const event of events) {
          if (event?.type !== "PushEvent" || event.public === false) continue;
          const at = Date.parse(event.created_at);
          const repo = typeof event.repo?.name === "string" ? event.repo.name.split("/").pop() : "";
          if (Number.isFinite(at) && (!latest || at > latest.at)) latest = { at, repo: repo ?? "" };
        }
        if (latest) setPush(latest);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const sha = process.env.NEXT_PUBLIC_BUILD_SHA;

  return (
    <dl className="live">
      <div>
        <dt>Pilani, IN</dt>
        <dd suppressHydrationWarning>{now ? `${pilaniTime.format(now)} IST` : "··:·· IST"}</dd>
      </div>
      {push && now && (
        <div>
          <dt>Last push</dt>
          <dd>
            {ago(push.at, now)}
            {push.repo && <span className="live-sub"> to {push.repo}</span>}
          </dd>
        </div>
      )}
      {sha && (
        <div>
          <dt>Rev</dt>
          <dd>{sha}</dd>
        </div>
      )}
    </dl>
  );
}
