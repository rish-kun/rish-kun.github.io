import { formatCount, monthLabel, type TimelineMonth } from "@/lib/timeline";

interface Props {
  /** Every month on record, oldest first. */
  months: TimelineMonth[];
  /** How many recent months are drawn darker, to match the exhibit beside it. */
  window?: number;
}

/**
 * The whole commit record, one thin bar per month, grouped by year on one
 * linear scale. The yearly totals are printed, and the same numbers are in
 * the image's label for screen readers. No client JavaScript.
 */
export function HistoryChart({ months, window = 8 }: Props) {
  const max = Math.max(1, ...months.map((m) => m.total));
  const recent = new Set(months.slice(-window).map((m) => m.month));
  const last = months[months.length - 1]?.month;

  const years = new Map<string, TimelineMonth[]>();
  for (const m of months) {
    const y = m.month.slice(0, 4);
    years.set(y, [...(years.get(y) ?? []), m]);
  }
  const totals = [...years].map(([y, ms]) => [y, ms.reduce((n, m) => n + m.total, 0)] as const);

  return (
    <figure style={{ margin: 0 }}>
      <div
        className="years"
        role="img"
        aria-label={`Commits per month since ${totals[0]?.[0]}. Yearly totals: ${totals
          .map(([y, n]) => `${y} ${formatCount(n)}`)
          .join(", ")}.`}
      >
        {[...years].map(([year, ms], i) => (
          <div className="year" key={year} style={{ flexGrow: ms.length }}>
            <div className="year-bars">
              {ms.map((m) => (
                <i
                  key={m.month}
                  className={m.month === last ? "cur" : recent.has(m.month) ? "recent" : undefined}
                  style={{ height: `${(m.total / max) * 100}%` }}
                  title={`${monthLabel(m.month, true)}: ${formatCount(m.total)}`}
                />
              ))}
            </div>
            <span>{year}</span>
            <b>{formatCount(totals[i][1])}</b>
          </div>
        ))}
      </div>
      <figcaption className="years-key">
        <span>
          <i className="cur" /> {last ? monthLabel(last, true) : "Latest month"}
        </span>
        <span>
          <i className="recent" /> Latest {window} months
        </span>
        <span>
          <i /> Earlier
        </span>
      </figcaption>
    </figure>
  );
}
