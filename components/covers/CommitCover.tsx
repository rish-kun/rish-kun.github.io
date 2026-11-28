import Link from "next/link";
import type { CSSProperties } from "react";
import { formatCount, monthLabel, type TimelineMonth } from "@/lib/timeline";
import { Cover } from "@/components/ui/Cover";

interface Props {
  /** Every month on record, oldest first. */
  months: TimelineMonth[];
  /** How many recent months to draw. */
  window?: number;
  /** How many of those are the "recent" ones, drawn darker. Matches the sidebar strip. */
  recent?: number;
}

/**
 * Home's cover: my commits per month, drawn from timeline.json. Heights
 * are on a square-root scale so quiet months stay visible next to the
 * busiest one, and the caption says so; hover a bar for its exact count.
 * A month with no commits is a flat tick, not a short bar.
 */
export function CommitCover({ months, window = 24, recent = 8 }: Props) {
  const shown = months.slice(-window);
  if (!shown.length) return null;
  const max = Math.max(1, ...shown.map((m) => m.total));
  const first = shown[0].month;
  const last = shown[shown.length - 1].month;
  const total = shown.reduce((n, m) => n + m.total, 0);
  const peak = shown.reduce((a, b) => (b.total > a.total ? b : a));

  return (
    <Cover
      hue="grey"
      label={`My commits per month from ${monthLabel(first, true)} to ${monthLabel(last, true)}: ${formatCount(
        total,
      )} in total. The busiest month is ${monthLabel(peak.month, true)}, with ${formatCount(peak.total)}.`}
      note={
        <>
          My commits per month, {monthLabel(first, true)} – {monthLabel(last, true)} · square-root scale ·{" "}
          <Link href="/now/#activity">timeline</Link>
        </>
      }
    >
      <div className="cv-bars" aria-hidden="true">
        {shown.map((m, i) => {
          const fromEnd = shown.length - 1 - i;
          const cls = [m.total === 0 && "zero", fromEnd === 0 ? "cur" : fromEnd < recent && "recent"]
            .filter(Boolean)
            .join(" ");
          return (
            <i
              key={m.month}
              className={cls || undefined}
              style={{ "--v": m.total === 0 ? 0 : Math.max(3, Math.sqrt(m.total / max) * 100) } as CSSProperties}
              data-year={m.month.endsWith("-01") ? m.month.slice(0, 4) : undefined}
            >
              <span>
                {monthLabel(m.month, true)} · {formatCount(m.total)}
              </span>
            </i>
          );
        })}
      </div>
    </Cover>
  );
}
