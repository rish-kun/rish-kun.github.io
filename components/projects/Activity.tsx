"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { A } from "@/components/ui";
import { cn, formatCount, formatDate, shortMonth } from "@/lib/format";
import { TIMELINE_URL, cleanTimeline, fromFirstCommit, type ActivityData } from "./activity-data";

const RECENT = 8;
const MAX_ROWS = 8;

const yearOf = (month: string) => month.slice(0, 4);
const longMonth = (month: string) => formatDate(month);
const rangeLabel = (first: string, last: string) =>
  yearOf(first) === yearOf(last)
    ? `${shortMonth(first)} – ${shortMonth(last)} ${yearOf(last)}`
    : `${shortMonth(first)} ${yearOf(first)} – ${shortMonth(last)} ${yearOf(last)}`;

/**
 * The commit history, in the same language as the Home pulse: plain bars on a
 * hairline, linear scale, the current month in the accent. It opens on the
 * last eight months; the margin switches to the full history. Pointing at a
 * month (or ← → with the chart focused) lists what the commits went to.
 *
 * It renders from the bundled copy, then swaps in the live file if the fetch
 * succeeds and is at least as new.
 */
export function Activity({ initial, i }: { initial: ActivityData; i?: number }) {
  const [data, setData] = useState(initial);
  const [live, setLive] = useState(false);
  const [full, setFull] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const bars = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(TIMELINE_URL, { signal: ctrl.signal, cache: "no-cache" })
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        const next = cleanTimeline(raw);
        if (!next) return;
        // Never replace the bundled copy with an older file.
        if ((next.generatedAt ?? "") < (initial.generatedAt ?? "")) return;
        setData(next);
        setLive(true);
      })
      .catch(() => {
        /* offline or blocked: the bundled copy stays */
      });
    return () => ctrl.abort();
  }, [initial.generatedAt]);

  const view = useMemo(
    () => (full ? fromFirstCommit(data.months) : data.months.slice(-RECENT)),
    [data.months, full],
  );
  const last = view.length - 1;
  const found = picked ? view.findIndex((m) => m.month === picked) : -1;
  const at = found === -1 ? last : found;
  const month = view[at];
  const current = data.months[data.months.length - 1].month;
  const max = Math.max(...view.map((m) => m.total), 1);
  const total = view.reduce((sum, m) => sum + m.total, 0);

  const shown = month.groups.slice(0, MAX_ROWS);
  const rest = month.groups.slice(MAX_ROWS);
  const top = Math.max(shown[0]?.commits ?? 0, 1);

  function pick(n: number) {
    setPicked(view[Math.min(last, Math.max(0, n))].month);
  }

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) {
      e.preventDefault();
      pick(at + step);
    } else if (e.key === "Home") {
      e.preventDefault();
      pick(0);
    } else if (e.key === "End") {
      e.preventDefault();
      pick(last);
    }
  }

  function onPointer(e: PointerEvent) {
    const box = bars.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    pick(Math.floor(((e.clientX - box.left) / box.width) * view.length));
  }

  const dense = view.length > 24;

  return (
    <section
      id="activity"
      aria-labelledby="activity-h"
      className={cn("grid3 sec", i !== undefined && "in")}
      style={i !== undefined ? ({ "--i": i } as CSSProperties) : undefined}
    >
      <div className="c-margin label">
        <h2 id="activity-h" className="label-title">
          Activity
        </h2>
        <span className="label-sub mono" role="group" aria-label="Range">
          <RangeButton on={!full} onClick={() => setFull(false)}>
            {RECENT} months
          </RangeButton>
          <span aria-hidden="true" className="mx-1.5">
            ·
          </span>
          <RangeButton on={full} onClick={() => setFull(true)}>
            All
          </RangeButton>
        </span>
      </div>

      <div className="c-measure">
        <div
          className="mono -mx-1 touch-pan-y select-none rounded-[3px] px-1 text-ink-3"
          tabIndex={0}
          role="group"
          aria-label={`Commits per month, ${rangeLabel(view[0].month, view[last].month)}: ${formatCount(total)} in total. Use the left and right arrow keys to read each month.`}
          onKeyDown={onKeyDown}
        >
          <div className="mb-2.5 flex justify-between gap-4">
            <span>Commits per month, {rangeLabel(view[0].month, view[last].month)}</span>
            <b className="font-medium text-ink">{formatCount(total)}</b>
          </div>
          <ol
            ref={bars}
            aria-hidden="true"
            className="flex h-24 cursor-crosshair items-end border-b border-rule-2 lg:h-[120px]"
            onPointerDown={onPointer}
            onPointerMove={onPointer}
          >
            {view.map((m, n) => (
              <li
                key={m.month}
                className={cn("relative flex h-full flex-1 items-end", dense ? "px-[0.5px]" : "px-[3px] first:pl-0 last:pr-0")}
              >
                <i
                  className={cn(
                    "block min-h-[2px] w-full origin-bottom rounded-t-[1px] transition-colors duration-150 ease-site",
                    "motion-safe:animate-[grow_0.7s_var(--ease)_both]",
                    m.month === current ? "bg-accent" : n === at ? "bg-ink" : "bg-[var(--bar)]",
                    m.total === 0 && "opacity-0",
                  )}
                  style={{ height: `${(m.total / max) * 100}%`, animationDelay: `${Math.min(n, 24) * 30}ms` }}
                />
                {n === at ? <span className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-ink" /> : null}
              </li>
            ))}
          </ol>
          {dense ? (
            <div aria-hidden="true" className="relative mt-2.5 h-5">
              {view.map((m, n) =>
                m.month.endsWith("-01") || n === 0 ? (
                  <span
                    key={m.month}
                    className={cn("absolute top-0", n === 0 && !m.month.endsWith("-01") && "hidden")}
                    style={{ left: `${(n / view.length) * 100}%` }}
                  >
                    {yearOf(m.month)}
                  </span>
                ) : null,
              )}
            </div>
          ) : (
            <ol aria-hidden="true" className="mt-2.5 flex">
              {view.map((m, n) => (
                <li
                  key={m.month}
                  className={cn(
                    "flex-1 text-center transition-colors duration-150 ease-site first:text-left last:text-right",
                    n === at && "text-ink",
                  )}
                >
                  {shortMonth(m.month)}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <p className="c-aside mt-4 lg:mt-0" aria-live="polite" aria-atomic="true">
        <span className="ev-value">{formatCount(month.total)}</span>
        <span className="ev-caption">commits in {longMonth(month.month)}</span>
      </p>

      <div className="c-measure mt-6 lg:mt-8">
        <h3 className="mono mb-2 text-ink-3">
          {longMonth(month.month)}, by project
          <span className="vh"> ({month.groups.length} groups)</span>
        </h3>
        <div className="min-h-[352px]">
          {month.groups.length === 0 ? (
            <p className="border-t border-rule py-[9px] text-ink-3">No commits this month.</p>
          ) : (
            <ol className="border-t border-rule">
              {shown.map((g) => (
                <li key={g.label} className="relative flex items-baseline justify-between gap-6 border-b border-rule py-[9px]">
                  {g.url ? (
                    <A href={g.url} className="link ext">
                      {g.label}
                    </A>
                  ) : (
                    <span className="text-ink-2">{g.label}</span>
                  )}
                  <span className="mono text-ink">{formatCount(g.commits)}</span>
                  {/* the row's own hairline, darkened in proportion */}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-px left-0 h-px bg-ink-3 transition-[width] duration-200 ease-site"
                    style={{ width: `${(g.commits / top) * 100}%` }}
                  />
                </li>
              ))}
              {rest.length > 0 ? (
                <li className="flex items-baseline justify-between gap-6 border-b border-rule py-[9px] text-ink-3">
                  <span>
                    {rest.length} smaller {rest.length === 1 ? "group" : "groups"}
                  </span>
                  <span className="mono">{formatCount(rest.reduce((sum, g) => sum + g.commits, 0))}</span>
                </li>
              ) : null}
            </ol>
          )}
        </div>
      </div>

      <div className="c-measure mt-5 text-pretty text-small text-ink-3">
        <p>
          Monthly commits across my public, private and organisation repositories, refreshed weekly from GitHub’s
          contributor stats. Linked rows are public repositories; private and organisation work is grouped by theme
          and not named. It counts default-branch commits authored by rish-kun, and GitHub’s contributor stats API
          leaves out repositories with more than 10,000 commits.
        </p>
        <p className="mono mt-2.5">
          <A href={TIMELINE_URL} className="link ext text-ink-2">
            timeline.json
          </A>
          {data.generatedAt ? <> · generated {formatDate(data.generatedAt.slice(0, 10))}</> : null}
          <> · {live ? "live" : "bundled copy"}</>
        </p>
      </div>
    </section>
  );
}

function RangeButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "-my-1.5 cursor-pointer py-1.5 transition-colors duration-150 ease-site hover:text-ink",
        on ? "text-ink underline decoration-ink-3 underline-offset-4" : "text-ink-3",
      )}
    >
      {children}
    </button>
  );
}
