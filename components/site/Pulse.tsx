"use client";

import { useState } from "react";
import type { PulseMonth } from "@/lib/timeline";
import { formatCount } from "@/lib/format";

/**
 * The pulse: monthly commit totals as eight bars. Linear scale, current month
 * in the accent. Hover a bar, or focus the chart and use ← →, and the header
 * swaps from the total to that month. One tab stop, not eight.
 */
export function Pulse({ months }: { months: PulseMonth[] }) {
  const [active, setActive] = useState<number | null>(null);
  const total = months.reduce((sum, m) => sum + m.total, 0);
  const max = Math.max(...months.map((m) => m.total), 1);
  const last = months.length - 1;
  const shown = active === null ? null : months[active];

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const step = e.key === "ArrowRight" ? 1 : -1;
      setActive((a) => Math.min(last, Math.max(0, (a ?? (step === 1 ? -1 : last + 1)) + step)));
    } else if (e.key === "Escape") {
      setActive(null);
    }
  }

  return (
    <figure
      className="pulse c-aside mono"
      tabIndex={0}
      role="group"
      aria-label={`Commits per month, ${months[0].label} to ${months[last].label} ${months[last].year}: ${formatCount(total)} in total. Use the left and right arrow keys to read each month.`}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
      onPointerLeave={() => setActive(null)}
    >
      <figcaption className="pulse-read" aria-live="polite">
        <span>{shown ? `${shown.label} ${shown.year}` : `Commits, ${months.length} mo`}</span>
        <b>{formatCount(shown ? shown.total : total)}</b>
      </figcaption>
      <ol className="pulse-bars" aria-hidden="true">
        {months.map((m, n) => (
          <li
            key={m.month}
            className={[n === last ? "cur" : "", n === active ? "on" : ""].join(" ")}
            style={{ "--h": `${(m.total / max) * 100}%`, "--n": n } as React.CSSProperties}
            onPointerEnter={() => setActive(n)}
            onPointerDown={() => setActive(n)}
          >
            <i />
          </li>
        ))}
      </ol>
      <div className="pulse-axis" aria-hidden="true">
        <span>{months[0].label}</span>
        <span>{months[last].label}</span>
      </div>
    </figure>
  );
}
