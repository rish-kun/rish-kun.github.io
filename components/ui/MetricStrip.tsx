import { useId, type ReactNode } from "react";
import { MarginNote, Spread } from "./Margin";

export interface MetricItem {
  value: string;
  label: string;
  source?: string;
}

/**
 * Up to three numbers on a ruled strip. Their sources are printed in the
 * margin beside the strip, merged where numbers share one, and each number
 * lights its source on hover. Where the margin folds, the source sits under
 * its own number instead.
 */
export function MetricStrip({
  items,
  className = "",
  margin,
}: {
  items: MetricItem[];
  className?: string;
  /** More notes for the margin beside the strip, e.g. a <TermNote>. */
  margin?: ReactNode;
}) {
  const uid = useId();
  if (!items.length) return null;
  const shown = items.slice(0, 3);

  const sources: { source: string; values: string[] }[] = [];
  for (const m of shown) {
    if (!m.source) continue;
    const at = sources.find((s) => s.source === m.source);
    if (at) at.values.push(m.value);
    else sources.push({ source: m.source, values: [m.value] });
  }
  const key = (source?: string) => (source ? `${uid}-${sources.findIndex((s) => s.source === source)}` : undefined);

  const strip = (
    <dl className={`spec raise ${className}`.trim()} data-count={shown.length}>
      {shown.map((m) => (
        <div key={m.value + m.label} data-rk={key(m.source)}>
          <dt>{m.label}</dt>
          <dd className={m.source ? "marked" : undefined}>{m.value}</dd>
          {m.source && <small>{m.source}</small>}
        </div>
      ))}
    </dl>
  );
  if (!sources.length && !margin) return strip;

  return (
    <Spread
      className="spread-spec"
      margin={
        <>
          {sources.length > 0 && (
            <MarginNote kind="src" label={sources.length > 1 ? "Sources" : "Source"} className="mn-slips">
              {sources.map((s) => (
                <span className="slip-line" key={s.source} data-rk={key(s.source)}>
                  <b>{s.values.join(" · ")}</b>
                  {s.source}
                </span>
              ))}
            </MarginNote>
          )}
          {margin}
        </>
      }
    >
      {strip}
    </Spread>
  );
}
