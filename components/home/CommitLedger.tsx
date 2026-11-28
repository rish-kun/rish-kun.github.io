"use client";

import { useEffect, useState } from "react";
import { MoreLink } from "@/components/ui";
import { isTimeline, lastMonths, monthInitial, monthName, monthTotals, peak, sum, type MonthBar } from "@/lib/timeline-shared";
import s from "./home.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * Eight hairline-ruled bars: commits per month across every repository I
 * work in. Rendered from the bundled data, then refreshed from the public
 * timeline.json once the page is idle. Linear scale; the busiest month takes
 * the accent.
 */
export function CommitLedger({ initial, src, window: n = 8 }: { initial: MonthBar[]; src: string; window?: number }) {
  const [bars, setBars] = useState(initial);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = () =>
      fetch(src, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (isTimeline(data)) setBars(lastMonths(monthTotals(data), n));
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
  }, [src, n]);

  const top = peak(bars);
  const max = Math.max(1, top?.total ?? 1);
  const total = sum(bars);

  return (
    <div>
      <h3 className={s.ledgerTitle}>Commits, last {bars.length} months</h3>
      <ol className={s.bars}>
        {bars.map((b) => (
          <li key={b.month} className={s.month} data-peak={b.month === top?.month}>
            <span className="sr-only">
              {monthName(b.month)} {b.month.slice(0, 4)}: {fmt(b.total)} commits
            </span>
            <span className={s.count} aria-hidden="true">
              {fmt(b.total)}
            </span>
            <span className={s.plot} aria-hidden="true">
              <span className={s.barFill} style={{ height: `${(b.total / max) * 100}%` }} />
            </span>
            <span className={s.initial} aria-hidden="true">
              {monthInitial(b.month)}
            </span>
          </li>
        ))}
      </ol>
      <p className={s.ledgerNote}>
        {top ? `${fmt(top.total)} in ${monthName(top.month)}; ` : ""}
        {fmt(total)} across the {bars.length} months.
      </p>
      <MoreLink href="/projects/#commits" className="mt-1">
        Full history
      </MoreLink>
    </div>
  );
}
