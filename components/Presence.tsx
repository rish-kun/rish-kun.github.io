"use client";

import { useEffect, useState } from "react";
import { config } from "@/config";

type Push = { at: number; repo: string; owner: string };

const CACHE_KEY = "presence:last-push";
const CACHE_MS = 10 * 60 * 1000;
const FRESH_MS = 48 * 60 * 60 * 1000;

function ago(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

function readCache(): Push | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as { savedAt: number; push: Push };
    return Date.now() - cached.savedAt < CACHE_MS ? cached.push : null;
  } catch {
    return null;
  }
}

function latestPush(events: unknown): Push | null {
  if (!Array.isArray(events)) return null;
  let best: Push | null = null;
  for (const event of events) {
    if (event?.type !== "PushEvent" || event.public === false) continue;
    const at = Date.parse(event.created_at);
    const [owner, repo] = String(event.repo?.name ?? "").split("/");
    if (!Number.isFinite(at) || !owner || !repo) continue;
    if (!best || at > best.at) best = { at, repo, owner };
  }
  return best;
}

/**
 * One line of live presence: the last public push and the local time in
 * Pilani. Public events only. If GitHub does not answer, the line simply
 * keeps the clock.
 */
export default function Presence() {
  const { eventsUrl, timeZone, place } = config.presence;
  const [now, setNow] = useState<number | null>(null);
  const [push, setPush] = useState<Push | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setPush(cached);
      return;
    }
    const controller = new AbortController();
    fetch(eventsUrl, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((events) => {
        const found = latestPush(events);
        if (!found) return;
        setPush(found);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), push: found }));
        } catch {
          /* private mode: nothing to do */
        }
      })
      .catch(() => {
        /* fail silently: the clock stays */
      });
    return () => controller.abort();
  }, [eventsUrl]);

  if (now === null) {
    return (
      <p className="presence caps">
        <span className="dot" aria-hidden />
        {place}, UTC+5:30.
      </p>
    );
  }

  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  })
    .format(now)
    .split(":");
  const fresh = push !== null && now - push.at < FRESH_MS;

  return (
    <p className="presence caps">
      <span className="dot" data-fresh={fresh || undefined} aria-hidden />
      {push && (
        <>
          Last push{" "}
          <time dateTime={new Date(push.at).toISOString()}>{ago(now - push.at)}</time>, to{" "}
          <a
            className="link"
            href={`https://github.com/${push.owner}/${push.repo}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {push.repo}
          </a>
          .{" "}
        </>
      )}
      <span className="nowrap">
        <span className="tnum" aria-label={`${hours}:${minutes}`}>
          {hours}
          <span className="colon" aria-hidden>
            :
          </span>
          {minutes}
        </span>{" "}
        in {place}.
      </span>
    </p>
  );
}
