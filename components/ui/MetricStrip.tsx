import { Fact } from "./Fact";

export interface MetricItem {
  value: string;
  label: string;
  source?: string;
}

/**
 * Up to three numbers in a bordered strip. Sourced values become Facts. Inside
 * a Row only those Facts sit above the row link, so the rest of the strip
 * still opens the row.
 */
export function MetricStrip({ items, className = "" }: { items: MetricItem[]; className?: string }) {
  if (!items.length) return null;
  const shown = items.slice(0, 3);
  return (
    <dl className={`metrics ${className}`.trim()} data-count={shown.length}>
      {shown.map((m) => (
        <div key={m.value + m.label}>
          <dt>{m.label}</dt>
          <dd>{m.source ? <Fact source={m.source}>{m.value}</Fact> : m.value}</dd>
        </div>
      ))}
    </dl>
  );
}
