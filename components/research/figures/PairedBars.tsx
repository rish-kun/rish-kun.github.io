import { formatCount } from "@/lib/format";

export type BarPair = {
  label: string;
  /** Baseline value (grey bar). */
  base: number;
  /** Compared value (dark bar). */
  value: number;
  /** Text after the compared value, e.g. “2.99×”. */
  note?: string;
};

/**
 * Two bars per row on one shared linear scale, each with its value written
 * beside it, so the chart reads without the legend.
 */
export function PairedBars({
  rows,
  unit,
  baseLabel,
  valueLabel,
}: {
  rows: BarPair[];
  unit: string;
  baseLabel: string;
  valueLabel: string;
}) {
  const max = Math.max(...rows.map((r) => Math.max(r.base, r.value)));
  // The widest value label needs ~150px to the right of the longest bar.
  const width = (v: number) => `calc((100% - 150px) * ${(v / max).toFixed(4)})`;

  return (
    <div className="font-mono text-mono text-ink-3">
      <p className="mb-4 flex gap-5" aria-hidden="true">
        <span className="flex items-center gap-2">
          <i className="block h-1.5 w-3 rounded-[1px] bg-[var(--bar)]" />
          {baseLabel}
        </span>
        <span className="flex items-center gap-2">
          <i className="block h-1.5 w-3 rounded-[1px] bg-ink" />
          {valueLabel}
        </span>
      </p>
      <dl className="space-y-4">
        {rows.map((r) => (
          <div key={r.label} className="sm:grid sm:grid-cols-[128px_minmax(0,1fr)] sm:items-center sm:gap-x-3">
            <dt className="mb-1 tabular-nums text-ink-2 sm:mb-0">{r.label}</dt>
            <dd className="space-y-0.5">
              <span className="flex items-center gap-2">
                <i className="block h-1.5 min-w-px rounded-[1px] bg-[var(--bar)]" style={{ width: width(r.base) }} />
                <span className="whitespace-nowrap tabular-nums">
                  <span className="vh">{baseLabel}: </span>
                  {formatCount(r.base)} {unit}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <i className="block h-1.5 min-w-px rounded-[1px] bg-ink" style={{ width: width(r.value) }} />
                <span className="whitespace-nowrap tabular-nums text-ink">
                  <span className="vh">{valueLabel}: </span>
                  {formatCount(r.value)} {unit}
                  {r.note ? <span className="text-ink-3"> · {r.note}</span> : null}
                </span>
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
