import { formatCount, monthLabel, type TimelineMonth } from "@/lib/timeline";

const MONTHS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];

interface Props {
  /** Every month on record, oldest first. */
  months: TimelineMonth[];
  /** How many recent months the main chart shows. */
  window?: number;
}

/**
 * Monthly commits on a linear scale. The last `window` months get labelled
 * bars; the full record sits in a <details> below: a drawing grouped by
 * year, and a month-by-year table with every count. No client JavaScript.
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
  const yearKeys = [...years.keys()];
  const byMonth = new Map(months.map((m) => [m.month, m]));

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
        {/* The drawing is for sighted readers; the table under it carries every count. */}
        <div className="years" aria-hidden="true">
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
        <div className="hist-wrap">
          <table className="hist-table">
            <caption className="sr-only">Commits per month since {firstYear}</caption>
            <thead>
              <tr>
                <td />
                {yearKeys.map((y) => (
                  <th key={y} scope="col">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((mm) => (
                <tr key={mm}>
                  <th scope="row">{monthLabel(`2000-${mm}`)}</th>
                  {yearKeys.map((y) => {
                    const m = byMonth.get(`${y}-${mm}`);
                    return (
                      <td key={y} className={m && m.total === 0 ? "zero" : m?.month === lastMonth ? "cur" : undefined}>
                        {m ? formatCount(m.total) : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
