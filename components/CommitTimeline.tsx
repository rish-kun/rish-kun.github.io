"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { config } from "@/config";
import {
  commitWord,
  formatCount,
  formatUpdated,
  monthParts,
  OTHER,
  OTHER_SLOT,
  RECENT_MONTHS,
  slotColor,
  type Month,
} from "@/lib/timeline";
import CityCanvas, { type CityLabel } from "./CityCanvas";
import Numeral from "./Numeral";
import { useTimeline } from "./TimelineData";

type Range = "recent" | "all";

const RAIL_HEIGHT = 132;

export default function CommitTimeline({ poster }: { poster: React.ReactNode }) {
  const { timeline } = config;
  const { state, retry, slots, city } = useTimeline();
  const [range, setRange] = useState<Range>("recent");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [hover, setHover] = useState(-1);
  const [highlight, setHighlight] = useState(-1);
  const [live, setLive] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const columnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const months = state.status === "ready" ? state.data.months : null;
  const from = months ? (range === "recent" ? Math.max(0, months.length - RECENT_MONTHS) : 0) : 0;
  const view = useMemo(() => (months ? months.slice(from) : []), [months, from]);

  // Full history is wider than a phone: start it scrolled to the newest month.
  useEffect(() => {
    const rail = railRef.current;
    if (rail) rail.scrollLeft = rail.scrollWidth;
  }, [range, months]);

  const heading = (
    <div className="tl-head">
      <div>
        <h2 id="timeline-heading">{timeline.heading}</h2>
        <p>{timeline.intro}</p>
      </div>
    </div>
  );

  if (!months || view.length === 0) {
    return (
      <section id="timeline" className="tl wrap" aria-labelledby="timeline-heading">
        {heading}
        <div className="tl-stage is-empty">
          {poster}
          <div className="tl-status">
            {state.status === "loading" ? (
              <p role="status">Loading commit data…</p>
            ) : (
              <>
                <p role="alert">The commit data could not be loaded right now.</p>
                <p className="tl-status-actions">
                  <button type="button" className="hud-button" onClick={retry}>
                    Try again
                  </button>
                  <a href={config.github} target="_blank" rel="noopener noreferrer">
                    See the same chart on GitHub
                  </a>
                </p>
              </>
            )}
            <noscript>
              <p>
                This timeline needs JavaScript. The same data is on{" "}
                <a href={config.github}>the GitHub profile</a>.
              </p>
            </noscript>
          </div>
        </div>
      </section>
    );
  }

  const active = view.find((m) => m.month === activeKey) ?? view[view.length - 1];
  const activeLocal = view.indexOf(active);
  const activeIndex = from + activeLocal;
  const activeParts = monthParts(active.month);
  const max = Math.max(...view.map((m) => m.total), 1);
  const viewTotal = view.reduce((sum, m) => sum + m.total, 0);
  const updated = formatUpdated(state.status === "ready" ? state.data.generatedAt : undefined);
  const compact = view.length > 14;
  const rangeLabel = range === "recent" ? `the last ${view.length} months` : "all recorded months";
  const slotOf = (label: string) => slots.get(label) ?? OTHER_SLOT;

  // Legend entries carry their total for the visible range; series with no
  // commits in the range are left out.
  const viewTotals = new Map<number, number>();
  for (const month of view) {
    for (const group of month.groups) {
      const slot = slotOf(group.label);
      viewTotals.set(slot, (viewTotals.get(slot) ?? 0) + group.commits);
    }
  }
  const legend = [...slots.entries()]
    .filter(([, slot]) => viewTotals.has(slot))
    .map(([label, slot]) => ({ label, slot, total: viewTotals.get(slot) ?? 0 }));
  if (viewTotals.has(OTHER_SLOT)) {
    legend.push({ label: OTHER, slot: OTHER_SLOT, total: viewTotals.get(OTHER_SLOT) ?? 0 });
  }

  /** Stack order follows the legend, with everything else folded into Other on top. */
  const segmentsOf = (month: Month) => {
    const bySlot = new Map<number, number>();
    for (const group of month.groups) {
      const slot = slotOf(group.label);
      bySlot.set(slot, (bySlot.get(slot) ?? 0) + group.commits);
    }
    const order = [...new Set([...slots.values()]), OTHER_SLOT];
    return order.filter((slot) => bySlot.has(slot)).map((slot) => ({ slot, commits: bySlot.get(slot)! }));
  };

  const select = (index: number, focus = false) => {
    const clamped = Math.max(0, Math.min(view.length - 1, index));
    setActiveKey(view[clamped].month);
    if (focus) columnRefs.current[clamped]?.focus();
  };

  const onColumnKeyDown = (event: React.KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: view.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key], true);
    }
  };

  const labels: CityLabel[] = view.flatMap((month, i) => {
    const parts = monthParts(month.month);
    const isActive = i === activeLocal;
    if (!compact) return [{ month: from + i, text: parts.short, strong: isActive }];
    if (isActive) return [{ month: from + i, text: `${parts.short} ${parts.year}`, strong: true }];
    return parts.isJanuary && Math.abs(i - activeLocal) > 2 ? [{ month: from + i, text: parts.year }] : [];
  });

  const busiest = view.reduce((best, month) => (month.total > best.total ? month : best), view[0]);
  const jumps =
    range === "all"
      ? [
          { label: "First commits", month: view[0] },
          { label: "Busiest month", month: busiest },
          { label: "Latest", month: view[view.length - 1] },
        ]
      : [];

  return (
    <section id="timeline" className="tl wrap" aria-labelledby="timeline-heading">
      <div className="tl-head">
        <div>
          <h2 id="timeline-heading">{timeline.heading}</h2>
          <p>{timeline.intro}</p>
        </div>
        <div role="group" aria-label="Time range" className="toggle">
          {(
            [
              ["recent", `Last ${RECENT_MONTHS} months`],
              ["all", "Full history"],
            ] as [Range, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => {
                setRange(value);
                setActiveKey(null);
                setHover(-1);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="tl-grid">
        <div className={`tl-stage ${live ? "is-live" : ""}`}>
          {poster}
          <CityCanvas
            mode="explore"
            months={city}
            view={{ from, active: activeIndex, hover, highlight, mono: 0, follow: range === "all" }}
            labels={labels}
            onPick={(month) => month >= from && select(month - from)}
            onHover={setHover}
            onReady={setLive}
          />
          <p className="tl-readout" aria-hidden="true">
            <span>
              {activeParts.name} {activeParts.year}
            </span>
            <Numeral value={active.total} />
          </p>
          {live && <p className="tl-hint">Drag to turn. Click a month.</p>}
        </div>

        <div className="tl-rail-wrap">
          <p className="tl-sum">
            <span>
              <strong className="tnum">{formatCount(viewTotal)}</strong> {commitWord(viewTotal)} in {rangeLabel}
              {updated ? `, updated ${updated}` : ""}
            </span>
            {jumps.length > 0 && (
              <span className="tl-jumps">
                {jumps.map((jump) => {
                  const parts = monthParts(jump.month.month);
                  return (
                    <button
                      key={jump.label}
                      type="button"
                      onClick={() => select(view.indexOf(jump.month), true)}
                    >
                      {jump.label}, {parts.short} {parts.year}
                    </button>
                  );
                })}
              </span>
            )}
          </p>

          <div ref={railRef} className="tl-rail-scroll">
            <div
              role="group"
              aria-label={`Commits per month for ${rangeLabel}. Use the left and right arrow keys to move between months.`}
              className={`tl-rail ${compact ? "is-compact" : ""}`}
              style={compact ? { minWidth: view.length * 14 } : undefined}
            >
              {view.map((month, index) => {
                const parts = monthParts(month.month);
                const isActive = index === activeLocal;
                const height = month.total > 0 ? Math.max(4, (month.total / max) * RAIL_HEIGHT) : 0;
                const showYear = parts.isJanuary || index === 0;
                return (
                  <button
                    key={month.month}
                    ref={(node) => {
                      columnRefs.current[index] = node;
                    }}
                    type="button"
                    tabIndex={isActive ? 0 : -1}
                    aria-current={isActive ? "true" : undefined}
                    aria-label={`${parts.name} ${parts.year}: ${formatCount(month.total)} ${commitWord(month.total)}`}
                    onClick={() => select(index)}
                    onFocus={() => setActiveKey(month.month)}
                    onMouseEnter={() => setHover(from + index)}
                    onMouseLeave={() => setHover(-1)}
                    onKeyDown={(event) => onColumnKeyDown(event, index)}
                    className={from + index === hover ? "is-hover" : undefined}
                  >
                    <span className="tl-col" style={{ height: RAIL_HEIGHT }}>
                      {!compact && <span className="tl-col-total tnum">{formatCount(month.total)}</span>}
                      <span className="tl-stack" style={{ height }}>
                        {segmentsOf(month).map((segment) => (
                          <span
                            key={segment.slot}
                            style={{
                              flex: `${segment.commits} 1 0px`,
                              background: slotColor(segment.slot),
                              opacity: highlight >= 0 && highlight !== segment.slot ? 0.18 : 1,
                            }}
                          />
                        ))}
                      </span>
                    </span>
                    <span className="tl-tick" aria-hidden="true">
                      {!compact && <span>{parts.short}</span>}
                      {showYear && <span className="tl-year">{parts.year}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="tl-legend" aria-label="Projects. Select one to single it out.">
            {legend.map((entry) => (
              <li key={entry.label}>
                <button
                  type="button"
                  aria-pressed={highlight === entry.slot}
                  onClick={() => setHighlight(highlight === entry.slot ? -1 : entry.slot)}
                >
                  <span className="dot" style={{ background: slotColor(entry.slot) }} aria-hidden="true" />
                  {entry.label}
                  <span className="tnum">{formatCount(entry.total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="tl-detail">
          <h3 aria-live="polite">
            {activeParts.name} {activeParts.year}
            <span>
              {formatCount(active.total)} {commitWord(active.total)}
            </span>
          </h3>
          {active.groups.length === 0 ? (
            <p className="tl-none">No commits recorded this month.</p>
          ) : (
            <ul className="tl-groups">
              {active.groups.map((group) => (
                <li key={group.label}>
                  <span className="dot" style={{ background: slotColor(slotOf(group.label)) }} aria-hidden="true" />
                  <span className="tl-group-name">
                    {group.url ? (
                      <a href={group.url} target="_blank" rel="noopener noreferrer">
                        {group.label}
                      </a>
                    ) : (
                      group.label
                    )}
                    {!group.public && <em> private</em>}
                    {group.description && <small>{group.description}</small>}
                  </span>
                  <span className="tnum">{formatCount(group.commits)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <details className="tl-table">
        <summary>
          <span className="when-closed">Read this as a table</span>
          <span className="when-open">Hide the table</span>
        </summary>
        <div className="tl-table-scroll">
          <table>
            <caption className="sr-only">Commits per month for {rangeLabel}, newest first</caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="num">
                  Commits
                </th>
                <th scope="col">Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {[...view].reverse().map((month) => {
                const parts = monthParts(month.month);
                return (
                  <tr key={month.month}>
                    <th scope="row">
                      {parts.short} {parts.year}
                    </th>
                    <td className="num tnum">{formatCount(month.total)}</td>
                    <td>
                      {month.groups.length === 0
                        ? "None"
                        : month.groups.map((g) => `${g.label} ${formatCount(g.commits)}`).join(", ")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      <p className="tl-foot">{timeline.footnote}</p>
    </section>
  );
}
