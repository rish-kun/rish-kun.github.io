import { formatCount, monthLabel, type TimelineMonth } from "@/lib/timeline";

interface Props {
  /** Every month on record, oldest first. */
  months: TimelineMonth[];
  /** How many recent months the main chart shows. */
  window?: number;
  /** Months ("YYYY-MM") that have an element with id "m-YYYY-MM" on the page; their bars link to it. */
  anchors?: Set<string>;
}

/**
 * Monthly commits on a linear scale. The last `window` months get labelled
 * bars; the full record sits in a <details> below, grouped by year. No
 * client JavaScript.
 */
export function ActivityChart({ months, window = 8, anchors }: Props) {
  const recent = months.slice(-window);
  const max = Math.max(1, ...recent.map((m) => m.total));
  const allMax = Math.max(1, ...months.map((m) => m.total));
  const total = recent.reduce((n, m) => n + m.total, 0);
  const recentSet = new Set(recent.map((m) => m.month));
  const lastMonth = months[months.length - 1]?.month;

  const years = new Map<string, TimelineMonth[]>();
  for (const m of months) {
    const y = m.month.slice(0, 4);
    years.set(y, [...(years.get(y) ?? []), m]);
  }
  const firstYear = months[0]?.month.slice(0, 4);
  const summary = `Commits per month, ${monthLabel(recent[0].month, true)} to ${monthLabel(
    recent[recent.length - 1].month,
    true,
  )}: ${recent.map((m) => `${monthLabel(m.month)} ${m.total}`).join(", ")}. ${formatCount(total)} in total.`;

  return (
    <figure className="chart" style={{ marginInline: 0 }}>
      <p className="sr-only">{summary}</p>
      <div className="chart-bars">
        {recent.map((m, i) => {
          const cls = i === recent.length - 1 ? "chart-col cur" : "chart-col";
          const inner = (
            <>
              <span className="v" aria-hidden="true">
                {formatCount(m.total)}
              </span>
              <i aria-hidden="true" style={{ height: `${(m.total / max) * 78}%` }} />
            </>
          );
          return anchors?.has(m.month) ? (
            <a
              key={m.month}
              className={cls}
              href={`#m-${m.month}`}
              aria-label={`${monthLabel(m.month, true)}: ${formatCount(m.total)} commits. Jump to that month in the log.`}
            >
              {inner}
            </a>
          ) : (
            <div key={m.month} className={cls} aria-hidden="true">
              {inner}
            </div>
          );
        })}
      </div>
      <div className="chart-ax" aria-hidden="true">
        {recent.map((m) => (
          <span key={m.month}>{monthLabel(m.month)}</span>
        ))}
      </div>

      <details className="history">
        <summary>Full history, from {firstYear}</summary>
        <div
          className="years"
          role="img"
          aria-label={`Commits per month since ${firstYear}. Yearly totals: ${[...years]
            .map(([y, ms]) => `${y} ${ms.reduce((n, m) => n + m.total, 0)}`)
            .join(", ")}.`}
        >
          {[...years].map(([year, ms]) => (
            <div className="year" key={year} style={{ flexGrow: ms.length }}>
              <div className="year-bars">
                {ms.map((m) => (
                  <i
                    key={m.month}
                    className={m.month === lastMonth ? "cur" : recentSet.has(m.month) ? "recent" : undefined}
                    style={{ height: `${(m.total / allMax) * 100}%` }}
                    title={`${monthLabel(m.month, true)}: ${formatCount(m.total)}`}
                  />
                ))}
              </div>
              <span>{year}</span>
            </div>
          ))}
        </div>
      </details>
    </figure>
  );
}
