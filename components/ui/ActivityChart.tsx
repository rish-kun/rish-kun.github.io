import { formatCount, monthLabel, type TimelineMonth } from "@/lib/timeline";

interface Props {
  /** Every month on record, oldest first. */
  months: TimelineMonth[];
  /** How many recent months the main chart shows. */
  window?: number;
}

/**
 * Monthly commits on a linear scale. The last `window` months get labelled
 * bars; the full record sits in a <details> below, grouped by year. No
 * client JavaScript.
 */
export function ActivityChart({ months, window = 8 }: Props) {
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

  return (
    <figure className="chart" style={{ marginInline: 0 }}>
      <div
        className="chart-bars"
        role="img"
        aria-label={`Commits per month, ${monthLabel(recent[0].month, true)} to ${monthLabel(
          recent[recent.length - 1].month,
          true,
        )}: ${recent.map((m) => `${monthLabel(m.month)} ${m.total}`).join(", ")}. ${formatCount(total)} in total.`}
      >
        {recent.map((m, i) => (
          <div key={m.month} className={i === recent.length - 1 ? "chart-col cur" : "chart-col"}>
            <span className="v">{formatCount(m.total)}</span>
            <i style={{ height: `${(m.total / max) * 78}%` }} />
          </div>
        ))}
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
