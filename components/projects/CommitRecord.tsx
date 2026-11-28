"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import {
  RECENT_MONTHS,
  TIMELINE_URL,
  type Timeline,
  exportDate,
  formatCount,
  monthLabel,
  monthLong,
  monthRange,
  monthShort,
  normalizeTimeline,
} from "@/lib/timeline";

type Range = "recent" | "all";
type Source = "loading" | "live" | "bundled";

const share = (part: number, whole: number) => {
  if (!whole) return "0%";
  const pct = (part / whole) * 100;
  return pct > 0 && pct < 1 ? "<1%" : `${Math.round(pct)}%`;
};

/**
 * Monthly default-branch commits. One column per month; choosing a month
 * lists what it was made of, and choosing a line in that list traces it
 * across every month in view. Starts from the bundled copy and swaps in the
 * live file when it loads.
 */
export function CommitRecord({ initial }: { initial: Timeline }) {
  const [data, setData] = useState(initial);
  const [source, setSource] = useState<Source>("loading");
  const [range, setRange] = useState<Range>("recent");
  const [picked, setPicked] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const plot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* `?static=…` freezes the page for screenshots (see lib/homes-time.ts). */
    if (new URLSearchParams(window.location.search).has("static")) return;
    const ctrl = new AbortController();
    fetch(TIMELINE_URL, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => {
        const live = normalizeTimeline(json);
        if (live) {
          setData(live);
          setSource("live");
        } else {
          setSource("bundled");
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setSource("bundled");
      });
    return () => ctrl.abort();
  }, []);

  const months = range === "recent" ? data.months.slice(-RECENT_MONTHS) : data.months;
  const current = months.find((m) => m.month === picked) ?? months[months.length - 1];
  const index = months.indexOf(current);
  const max = Math.max(1, ...months.map((m) => m.total));
  const total = months.reduce((n, m) => n + m.total, 0);
  const dense = months.length > 14;

  /* A traced line must exist somewhere in view. */
  const inView = (label: string | null) =>
    label && months.some((m) => m.groups.some((g) => g.label === label)) ? label : null;
  const traced = inView(hovered) ?? inView(pinned);
  const tracedTotal = traced
    ? months.reduce((n, m) => n + (m.groups.find((g) => g.label === traced)?.commits ?? 0), 0)
    : 0;

  const select = (i: number, focus = false) => {
    const next = months[Math.min(months.length - 1, Math.max(0, i))];
    setPicked(next.month);
    if (focus) {
      requestAnimationFrame(() =>
        plot.current?.querySelector<HTMLButtonElement>(`[data-month="${next.month}"]`)?.focus(),
      );
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    const to =
      e.key === "ArrowLeft" ? index - 1 : e.key === "ArrowRight" ? index + 1 : e.key === "Home" ? 0 : e.key === "End" ? months.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    select(to, true);
  };

  const first = months[0].month;
  const last = months[months.length - 1].month;
  const exported = exportDate(data.generatedAt);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <p className="text-[14px] leading-5 text-ink-2">
          <span className="t-fig mr-2 text-ink">{formatCount(total)}</span>
          commits, {monthRange(first, last)}
        </p>
        <div
          role="group"
          aria-label="Period shown"
          className="no-print flex overflow-hidden rounded border border-rule-2 text-[12.5px] leading-[18px]"
        >
          {(
            [
              ["recent", `Last ${RECENT_MONTHS} months`],
              ["all", "Full history"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => setRange(value)}
              className={cx(
                "px-[10px] py-[5px] transition-colors duration-fast ease-site focus-visible:outline-offset-[-2px]",
                range === value ? "bg-ink text-bg" : "text-ink-2 hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Columns */}
      <div className="relative mt-6">
        {dense ? (
          <p aria-hidden="true" className="num absolute right-0 top-0 z-[1] -translate-y-1/2 bg-bg pl-2 text-[11.5px] leading-4 text-ink-3">
            {formatCount(max)}
          </p>
        ) : null}
        <div
          ref={plot}
          role="group"
          aria-label={`Commits per month, ${monthRange(first, last)}. Use the left and right arrow keys to move between months.`}
          onKeyDown={onKey}
          className={cx(
            "flex h-44 items-stretch border-b border-rule-2",
            dense ? "gap-px border-t border-t-rule sm:gap-[2px]" : "gap-2 pt-6 sm:gap-4",
          )}
        >
          {months.map((m, i) => {
            const isCurrent = m === current;
            const height = m.total ? Math.max((m.total / max) * 100, 1.5) : 0;
            const part = traced ? (m.groups.find((g) => g.label === traced)?.commits ?? 0) : 0;
            return (
              <button
                key={m.month}
                type="button"
                data-month={m.month}
                tabIndex={isCurrent ? 0 : -1}
                aria-pressed={isCurrent}
                aria-label={`${monthLong(m.month)}: ${formatCount(m.total)} commits`}
                onClick={() => select(i)}
                className="group/col relative min-w-0 flex-1 focus-visible:outline-offset-2"
              >
                {dense ? null : (
                  <span
                    aria-hidden="true"
                    style={{ bottom: `calc(${height}% + 4px)` }}
                    className={cx(
                      "num absolute inset-x-0 text-center text-[12px] leading-4 transition-[bottom,color] duration-move ease-site",
                      isCurrent ? "text-ink" : "text-ink-3",
                    )}
                  >
                    {formatCount(m.total)}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  style={{ height: `${height}%` }}
                  className={cx(
                    "absolute inset-x-0 bottom-0 overflow-hidden rounded-t-[1px] transition-[height,background-color] duration-move ease-site",
                    traced ? "bg-rule-2" : isCurrent ? "bg-ink" : "bg-ink-3 group-hover/col:bg-ink-2",
                  )}
                >
                  {part ? (
                    <span
                      className="absolute inset-x-0 bottom-0 bg-accent"
                      style={{ height: `${Math.max((part / m.total) * 100, 2)}%` }}
                    />
                  ) : null}
                </span>
                {/* The chosen month is marked under the baseline, so it reads even while a line is traced. */}
                {isCurrent ? <span aria-hidden="true" className="absolute inset-x-0 -bottom-[4px] h-[3px] bg-ink" /> : null}
              </button>
            );
          })}
        </div>

        {/* Axis */}
        <div aria-hidden="true" className={cx("num flex text-[12px] leading-4 text-ink-3", dense ? "gap-px sm:gap-[2px]" : "gap-2 sm:gap-4")}>
          {months.map((m, i) => {
            const january = m.month.endsWith("-01");
            if (dense) {
              return (
                <span key={m.month} className="relative h-9 min-w-0 flex-1">
                  {january ? (
                    <span className="absolute left-0 top-[7px] border-l border-rule-2 pl-1 pt-1">{m.month.slice(0, 4)}</span>
                  ) : null}
                </span>
              );
            }
            return (
              <span key={m.month} className={cx("min-w-0 flex-1 pt-3 text-center", m === current && "text-ink")}>
                {monthShort(m.month)}
                <span className="block text-[11.5px] text-ink-3">{i === 0 || january ? m.month.slice(0, 4) : " "}</span>
              </span>
            );
          })}
        </div>
      </div>

      <p className="t-small mt-2 flex min-h-5 items-center gap-2">
        {traced ? (
          <>
            <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-accent" />
            <span>
              <span className="text-ink">{traced}</span> · {formatCount(tracedTotal)} commits, {monthRange(first, last)}
            </span>
          </>
        ) : (
          "Choose a month for its breakdown, then a line to trace it across the chart."
        )}
      </p>

      {/* Breakdown of the chosen month */}
      <div className="mt-8 border-t border-rule-2 pt-4">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 className="t-row" aria-live="polite">
            {monthLong(current.month)}
          </h3>
          <p className="num text-[14px] leading-6 text-ink-2">
            {formatCount(current.total)} {current.total === 1 ? "commit" : "commits"}
            {current.groups.length > 1 ? ` across ${current.groups.length} repositories and themes` : ""}
          </p>
          <div className="no-print ml-auto flex gap-1.5 self-center">
            <Step label="Previous month" disabled={index === 0} onClick={() => select(index - 1)}>
              ←
            </Step>
            <Step label="Next month" disabled={index === months.length - 1} onClick={() => select(index + 1)}>
              →
            </Step>
          </div>
        </div>

        {current.groups.length ? (
          <ul role="list" className="mt-3" onMouseLeave={() => setHovered(null)}>
            {current.groups.map((g) => {
              const active = traced === g.label;
              return (
                <li
                  key={g.label}
                  onMouseEnter={() => setHovered(g.label)}
                  className="group/line relative border-t border-rule py-3 has-[button:focus-visible]:outline has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-accent md:grid md:grid-cols-9 md:gap-x-6"
                >
                  <p className="num text-[13px] leading-6 text-ink-3 md:col-span-2">
                    <span className={cx("text-[15px]", active ? "text-accent" : "text-ink")}>{formatCount(g.commits)}</span>
                    <span className="ml-2">{share(g.commits, current.total)}</span>
                  </p>
                  <div className="min-w-0 md:col-span-7">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <button
                        type="button"
                        aria-pressed={pinned === g.label}
                        aria-label={`${g.label}: trace across the chart`}
                        onClick={() => setPinned(pinned === g.label ? null : g.label)}
                        className={cx(
                          "stretch text-left text-[15px] leading-6 transition-colors duration-fast ease-site focus-visible:outline-none",
                          active ? "text-accent" : "text-ink",
                        )}
                      >
                        {g.label}
                      </button>
                      {g.public && g.url ? (
                        <a
                          href={g.url}
                          rel="noopener noreferrer"
                          aria-label={`${g.label} on GitHub`}
                          className="relative z-[1] text-[13px] leading-5 text-ink-2 transition-colors duration-fast ease-site hover:text-accent"
                        >
                          GitHub <span aria-hidden="true" className="text-[11px] text-ink-3">↗</span>
                        </a>
                      ) : g.public ? null : (
                        <span className="text-[13px] leading-5 text-ink-3">Private</span>
                      )}
                    </div>
                    {g.description ? <p className="t-small max-w-measure [text-wrap:pretty]">{g.description}</p> : null}
                    <div aria-hidden="true" className="mt-2 h-[2px] bg-rule">
                      <div
                        className={cx("h-full transition-[width,background-color] duration-move ease-site", active ? "bg-accent" : "bg-ink-3")}
                        style={{ width: `${Math.max((g.commits / current.total) * 100, 0.5)}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[15px] leading-6 text-ink-2">No commits on a default branch this month.</p>
        )}
      </div>

      <p className="t-small mt-6 max-w-measure border-t border-rule pt-4 [text-wrap:pretty]">
        Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes
        repositories with more than 10,000 commits.{" "}
        <span aria-live="polite">
          {exported
            ? source === "live"
              ? `Live from GitHub, exported ${exported}.`
              : source === "bundled"
                ? `GitHub could not be reached, so this is the copy bundled with the site, exported ${exported}.`
                : `Exported ${exported}.`
            : null}
        </span>
      </p>
    </div>
  );
}

function Step({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className={cx(
        "grid h-8 w-8 place-items-center rounded border border-rule-2 text-[14px] leading-none transition-colors duration-fast ease-site",
        disabled ? "cursor-default text-rule-2" : "text-ink-2 hover:border-accent hover:text-accent",
      )}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
