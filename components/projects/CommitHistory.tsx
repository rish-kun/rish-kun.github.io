"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { CommitMonth } from "@/content/commits";
import { cx } from "@/components/ui/cx";
import {
  TIMELINE_URL,
  fmt,
  longMonth,
  niceScale,
  parseTimeline,
  publicCommits,
  shortMonth,
  shortMonthYear,
  type Timeline,
} from "./commits";

type Props = {
  /** The bundled copy, already normalised. Shown at once and kept if the live fetch fails. */
  bundled: Timeline;
  /** How many months the default view shows. */
  recent?: number;
};

/** Groups listed for a month before "Show all". */
const LIMIT = 8;

const pct = (n: number, of: number) => `${of > 0 ? (n / of) * 100 : 0}%`;

function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}

/**
 * Monthly commits as an ordinary bar chart. The last eight months by default,
 * with a switch to the full history. Selecting a month lists what the commits
 * went to: public repositories by name, private and organisation work by theme.
 */
export function CommitHistory({ bundled, recent = 8 }: Props) {
  const [data, setData] = useState<Timeline>(bundled);
  const [live, setLive] = useState(false);
  const [full, setFull] = useState(false);
  // Offset from the newest month, so the selection survives a data refresh.
  const [fromEnd, setFromEnd] = useState(0);
  const [all, setAll] = useState(false);
  const bars = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    fetch(TIMELINE_URL, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const parsed = parseTimeline(json);
        if (parsed && parsed.generatedAt >= bundled.generatedAt) {
          setData(parsed);
          setLive(true);
        }
      })
      .catch(() => {
        /* offline or blocked: the bundled copy stays */
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [bundled.generatedAt]);

  const months = useMemo(() => (full ? data.months : data.months.slice(-recent)), [data, full, recent]);
  const selectedIdx = Math.max(0, months.length - 1 - Math.min(fromEnd, months.length - 1));
  const selected: CommitMonth = months[selectedIdx];
  const shown = all ? selected.groups : selected.groups.slice(0, LIMIT);
  const total = months.reduce((n, m) => n + m.total, 0);
  const { top, step } = niceScale(Math.max(...months.map((m) => m.total)));
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const firstYear = data.months[0]?.month.slice(0, 4);

  const select = (i: number, focus = false) => {
    const clamped = Math.min(months.length - 1, Math.max(0, i));
    setFromEnd(months.length - 1 - clamped);
    if (focus) bars.current?.querySelectorAll<HTMLButtonElement>("button")[clamped]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const move: Record<string, number> = {
      ArrowLeft: selectedIdx - 1,
      ArrowRight: selectedIdx + 1,
      Home: 0,
      End: months.length - 1,
    };
    if (e.key in move) {
      e.preventDefault();
      select(move[e.key], true);
    }
  };

  const setRange = (wantFull: boolean) => {
    setFull(wantFull);
    // Keep the same month selected when it is still in range; otherwise the newest.
    if (!wantFull && fromEnd > recent - 1) setFromEnd(0);
  };

  return (
    <div className={cx("ch", full && "ch--full")}>
      <div className="ch-grid">
        <div className="ch-chart">
          <div className="ch-bar">
            <p className="ch-total">
              <b>{fmt(total)}</b>
              <span>
                commits {full ? `since ${firstYear}` : `in the last ${months.length} months`}, across public, private and
                organisation repositories
              </span>
            </p>
            <div className="ch-range" role="group" aria-label="Range">
              <button type="button" aria-pressed={!full} onClick={() => setRange(false)}>
                Last {recent} months
              </button>
              <button type="button" aria-pressed={full} onClick={() => setRange(true)}>
                Since {firstYear}
              </button>
            </div>
          </div>
          <div className="ch-plot">
            <div className="ch-ticks" aria-hidden="true">
              {ticks.map((t) => (
                <span key={t} style={{ bottom: pct(t, top) }}>
                  <i>{fmt(t)}</i>
                </span>
              ))}
            </div>
            <ol
              className="ch-bars"
              ref={bars}
              onKeyDown={onKey}
              aria-label="Commits by month. Use the left and right arrow keys to move between months."
              style={{ "--n": months.length } as CSSProperties}
            >
              {months.map((m, i) => {
                const pub = publicCommits(m);
                const isSelected = i === selectedIdx;
                const january = m.month.endsWith("-01");
                return (
                  <li key={m.month} className={cx(isSelected && "is-on", full && january && "is-year")}>
                    <button
                      type="button"
                      tabIndex={isSelected ? 0 : -1}
                      aria-pressed={isSelected}
                      aria-label={`${longMonth(m.month)}: ${fmt(m.total)} commits, ${fmt(pub)} in public repositories`}
                      onClick={() => select(i)}
                    >
                      <span className="ch-col" aria-hidden="true">
                        <span className="ch-stack" style={{ height: m.total > 0 ? `max(2px, ${pct(m.total, top)})` : 0 }}>
                          {!full ? <span className="ch-val">{fmt(m.total)}</span> : null}
                          <span className="ch-fill">
                            <i className="ch-pub" style={{ height: pct(pub, m.total) }} />
                            <i className="ch-prv" />
                          </span>
                        </span>
                      </span>
                      <span className="ch-x" aria-hidden="true">
                        {full ? (january ? m.month.slice(0, 4) : "") : shortMonth(m.month)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          <ul className="ch-legend">
            <li>
              <i className="ch-pub" />
              Public repositories
            </li>
            <li>
              <i className="ch-prv" />
              Private and organisation work, by theme
            </li>
          </ul>
          <p className="ch-foot meta">
            Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with
            more than 10,000 commits. {live ? "Live data" : "Bundled data"}
            {formatDay(data.generatedAt) ? `, generated ${formatDay(data.generatedAt)}` : ""}. Showing{" "}
            {shortMonthYear(months[0].month)} to {shortMonthYear(months[months.length - 1].month)}.
          </p>
        </div>

        <section className="ch-detail" aria-label="Selected month">
          <header>
            <div aria-live="polite">
              <h3>{longMonth(selected.month)}</h3>
              <p className="meta">
                {fmt(selected.total)} {selected.total === 1 ? "commit" : "commits"}
              </p>
            </div>
            <div className="ch-step">
              <button
                type="button"
                onClick={() => select(selectedIdx - 1)}
                disabled={selectedIdx === 0}
                aria-label="Previous month"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => select(selectedIdx + 1)}
                disabled={selectedIdx === months.length - 1}
                aria-label="Next month"
              >
                →
              </button>
            </div>
          </header>
          {selected.groups.length === 0 ? (
            <p className="ch-none">No default-branch commits this month.</p>
          ) : (
            <ul className="ch-groups">
              {shown.map((g) => (
                <li key={g.label} className={cx(g.public ? "is-public" : "is-private")}>
                  <span className="ch-name">
                    {g.public && g.url ? (
                      <a href={g.url} rel="noreferrer">
                        {g.label}
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    ) : (
                      g.label
                    )}
                    {!g.public ? <span className="sr-only"> (private or organisation work)</span> : null}
                  </span>
                  <b>{fmt(g.commits)}</b>
                  <span className="ch-share" aria-hidden="true">
                    <i style={{ width: pct(g.commits, selected.groups[0].commits) }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {selected.groups.length > LIMIT ? (
            <button type="button" className="ch-more" aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? "Show fewer" : `Show all ${selected.groups.length}`}
            </button>
          ) : null}
        </section>
      </div>

    </div>
  );
}
