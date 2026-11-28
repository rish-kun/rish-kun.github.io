"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ExternalMark } from "@/components/ui";
import {
  dayLabel,
  foldMonths,
  fromFirstCommit,
  hasGroups,
  monthLabel,
  monthShort,
  type TimelineMonth,
} from "@/lib/timeline-shared";
import s from "./timeline.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");
const plural = (n: number) => `${fmt(n)} ${n === 1 ? "commit" : "commits"}`;

/**
 * Commits per month, with the selected month broken down by repository or
 * theme. Shows the last eight months by default and the whole history on
 * request. Renders from the bundled data, then refreshes from the public
 * timeline.json once the page is idle. Public repositories are linked;
 * private and organisation work appears by theme only.
 */
export function CommitTimeline({
  initial,
  generatedAt,
  src,
  recent = 8,
}: {
  /** Folded months from the first commit onwards, oldest first. */
  initial: TimelineMonth[];
  generatedAt: string;
  src: string;
  recent?: number;
}) {
  const [months, setMonths] = useState(initial);
  const [stamp, setStamp] = useState(generatedAt);
  const [full, setFull] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const barsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = () =>
      fetch(src, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!hasGroups(data)) return;
          const next = fromFirstCommit(foldMonths(data.months));
          if (next.length === 0) return;
          setMonths(next);
          if (typeof data.generatedAt === "string") setStamp(data.generatedAt);
        })
        .catch(() => {
          /* keep the bundled data */
        });
    const idle = typeof requestIdleCallback === "function" ? requestIdleCallback(run) : window.setTimeout(run, 1200);
    return () => {
      ctrl.abort();
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle as number);
      else clearTimeout(idle as number);
    };
  }, [src]);

  const visible = full ? months : months.slice(-recent);
  if (visible.length === 0) return <p className={s.empty}>No commit data yet.</p>;

  const index = Math.max(
    0,
    visible.findIndex((m) => m.month === picked) >= 0 ? visible.findIndex((m) => m.month === picked) : visible.length - 1,
  );
  const current = visible[index];
  const max = Math.max(1, ...visible.map((m) => m.total));
  const total = visible.reduce((a, m) => a + m.total, 0);
  const first = visible[0];
  const last = visible[visible.length - 1];
  const topGroup = Math.max(1, ...current.groups.map((g) => g.commits));

  function go(i: number, focus = false) {
    const next = visible[Math.min(visible.length - 1, Math.max(0, i))];
    setPicked(next.month);
    // tabindex="-1" buttons still take programmatic focus, so there is no need to wait for the re-render
    if (focus) barsRef.current?.querySelector<HTMLButtonElement>(`[data-month="${next.month}"]`)?.focus();
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const move: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: visible.length - 1 };
    if (!(e.key in move)) return;
    e.preventDefault();
    go(move[e.key], true);
  }

  return (
    <div>
      <div className={s.controls}>
        <p className={s.summary}>
          {plural(total)}, {monthShort(first.month)} {first.month.slice(0, 4)} to {monthShort(last.month)}{" "}
          {last.month.slice(0, 4)}
        </p>
        <div className={s.toggles} role="group" aria-label="Range">
          <button type="button" className={s.toggle} aria-pressed={!full} onClick={() => setFull(false)}>
            Last {Math.min(recent, months.length)} months
          </button>
          <button type="button" className={s.toggle} aria-pressed={full} onClick={() => setFull(true)}>
            Full history
          </button>
        </div>
      </div>

      <div className={s.frame}>
        <div className={s.chartCol}>
          <div className={s.chart}>
            {full ? (
              <span className={s.max} aria-hidden="true">
                {fmt(max)}
              </span>
            ) : null}
            <div
              ref={barsRef}
              className={s.bars}
              data-dense={full}
              role="group"
              aria-label="Commits per month. Use the left and right arrow keys to move between months."
              onKeyDown={onKey}
            >
              {visible.map((m, i) => {
                const on = i === index;
                const h = m.total === 0 ? 0 : Math.max(0.8, (m.total / max) * 100);
                return (
                  <button
                    key={m.month}
                    type="button"
                    className={s.bar}
                    data-month={m.month}
                    data-empty={m.total === 0}
                    aria-pressed={on}
                    aria-label={`${monthLabel(m.month)}: ${plural(m.total)}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(i)}
                  >
                    {!full ? (
                      <span className={s.count} style={{ bottom: `${h}%` }} aria-hidden="true">
                        {fmt(m.total)}
                      </span>
                    ) : null}
                    <span className={s.fill} style={{ height: m.total === 0 ? "1px" : `${h}%` }} />
                  </button>
                );
              })}
            </div>
            <div className={s.axis} data-dense={full} aria-hidden="true">
              {visible.map((m, i) => (
                <span key={m.month} className={s.tick} data-on={i === index}>
                  {full ? (
                    i === 0 || m.month.endsWith("-01") ? (
                      <span>{m.month.slice(0, 4)}</span>
                    ) : null
                  ) : (
                    monthShort(m.month)
                  )}
                </span>
              ))}
            </div>
          </div>
          <p className={s.chartNote}>
            Linear scale. Select a month to see where the commits went.
            {stamp ? ` Data from ${dayLabel(stamp)}.` : ""}
          </p>
        </div>

        <div>
          <div className={s.panelHead}>
            <h3 className={s.monthTitle} aria-live="polite">
              {monthLabel(current.month)}
            </h3>
            <span className={s.monthTotal}>{plural(current.total)}</span>
            <div className={s.steps}>
              <button
                type="button"
                className={s.stepBtn}
                onClick={() => go(index - 1)}
                disabled={index === 0}
                aria-label="Previous month"
              >
                ←
              </button>
              <button
                type="button"
                className={s.stepBtn}
                onClick={() => go(index + 1)}
                disabled={index === visible.length - 1}
                aria-label="Next month"
              >
                →
              </button>
            </div>
          </div>
          {current.groups.length === 0 ? (
            <p className={s.empty}>No commits this month.</p>
          ) : (
            <ol aria-label={`Where the commits went in ${monthLabel(current.month)}`}>
              {current.groups.map((g) => (
                <li key={g.label} className={s.group} data-public={g.public && Boolean(g.url)}>
                  <span className={s.gLabel}>
                    {g.public && g.url ? (
                      <a className="link" href={g.url} rel="noopener noreferrer">
                        {g.label}
                        <ExternalMark />
                      </a>
                    ) : (
                      g.label
                    )}
                  </span>
                  <span className={s.gCount}>{fmt(g.commits)}</span>
                  {g.description ? <span className={s.gDesc}>{g.description}</span> : null}
                  <span className={s.gShare} style={{ width: `${Math.max(1, (g.commits / topGroup) * 100)}%` }} aria-hidden="true" />
                </li>
              ))}
            </ol>
          )}
          <p className={s.key}>Linked rows are public repositories. The rest is private or organisation work, shown by theme rather than by name.</p>
        </div>
      </div>
    </div>
  );
}
