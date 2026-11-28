"use client";

import { useEffect, useState } from "react";

const EVENTS_URL = "https://api.github.com/users/rish-kun/events/public";

function ago(iso: string) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (!Number.isFinite(minutes)) return null;
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Local time in Pilani. Empty until mounted, so the static HTML never lies. */
export function PilaniTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="meta-item">
      Pilani <span className="tnum">{time ?? "--:--"}</span> IST
    </span>
  );
}

/** Most recent public push, from GitHub's public events. Renders nothing on any failure. */
export function LastPush() {
  const [when, setWhen] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(EVENTS_URL, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((events) => {
        if (!Array.isArray(events)) return;
        const push = events.find((event) => event?.type === "PushEvent" && event.public !== false);
        if (push && typeof push.created_at === "string") setWhen(ago(push.created_at));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!when) return null;
  return (
    <span className="meta-item">
      <span className="pulse" aria-hidden="true" />
      Last public push {when}
    </span>
  );
}

export function BuildHash() {
  const sha = process.env.NEXT_PUBLIC_BUILD_SHA;
  if (!sha) return null;
  return <span className="meta-item">Build {sha}</span>;
}
