import { Fact } from "./Fact";

export interface MetricItem {
  value: string;
  label: string;
  source?: string;
}

/** Up to three numbers in a bordered strip. Sourced values become Facts. */
export function MetricStrip({ items, className = "" }: { items: MetricItem[]; className?: string }) {
  if (!items.length) return null;
  const shown = items.slice(0, 3);
  return (
    <dl className={`metrics raise ${className}`.trim()} data-count={shown.length}>
      {shown.map((m) => (
        <div key={m.value + m.label}>
          <dt>{m.label}</dt>
          <dd>{m.source ? <Fact source={m.source}>{m.value}</Fact> : m.value}</dd>
        </div>
      ))}
    </dl>
  );
}
