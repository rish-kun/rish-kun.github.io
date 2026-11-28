import { cn } from "@/lib/format";

export type DatasetRole = {
  label: string;
  /** Prompts of this kind in each cluster. */
  perCluster: number;
  /** Tone of the cells. "mark" is the accent: use it for one role only. */
  tone: "ink" | "mid" | "bar" | "mark";
};

const TONE: Record<DatasetRole["tone"], string> = {
  ink: "bg-ink",
  mid: "bg-ink-3",
  bar: "bg-[var(--bar)]",
  mark: "bg-accent",
};

const LINE = "grid grid-cols-[88px_minmax(0,1fr)_28px] items-center gap-x-3 sm:grid-cols-[128px_minmax(0,1fr)_32px]";

/**
 * One cell per prompt. Columns are clusters, rows are the kind of prompt, so the
 * row labels carry the meaning and the colour only repeats it.
 */
export function DatasetGrid({
  clusters,
  roles,
  extra,
  split,
}: {
  clusters: number;
  roles: DatasetRole[];
  /** Prompts outside any cluster. */
  extra: { label: string; count: number };
  /** Optional bracket under the columns: how the clusters are divided. */
  split?: { label: string; count: number }[];
}) {
  const cols = { gridTemplateColumns: `repeat(${clusters}, minmax(0, 1fr))` };
  const total = roles.reduce((sum, r) => sum + r.perCluster * clusters, 0) + extra.count;
  const summary =
    roles.map((r) => `${r.perCluster * clusters} ${r.label.toLowerCase()}`).join(", ") +
    `, and ${extra.count} ${extra.label.toLowerCase()}: ${total} prompts across ${clusters} clusters.`;

  return (
    <div role="img" aria-label={summary} className="font-mono text-mono text-ink-3">
      <div aria-hidden="true">
        <div className={cn(LINE, "mb-2")}>
          <span />
          <span>{clusters} clusters →</span>
          <span />
        </div>
        <div className="space-y-2">
          {roles.map((role) => (
            <div key={role.label} className={LINE}>
              <span className="font-sans text-small text-ink-2">{role.label}</span>
              <span className="space-y-0.5">
                {Array.from({ length: role.perCluster }, (_, r) => (
                  <span key={r} className="grid gap-x-0.5" style={cols}>
                    {Array.from({ length: clusters }, (_, c) => (
                      <i key={c} className={cn("block h-2 rounded-[1px]", TONE[role.tone])} />
                    ))}
                  </span>
                ))}
              </span>
              <span className="text-right tabular-nums text-ink">{role.perCluster * clusters}</span>
            </div>
          ))}
        </div>
        {split ? (
          <div className={cn(LINE, "mt-2 items-start")}>
            <span />
            <span className="grid gap-x-0.5" style={cols}>
              {split.map((part) => (
                <span
                  key={part.label}
                  className="border-t border-ink-3 pt-1 leading-4"
                  style={{ gridColumn: `span ${part.count}` }}
                >
                  {part.count} {part.label}
                </span>
              ))}
            </span>
            <span />
          </div>
        ) : null}
        <div className={cn(LINE, "mt-4 border-t border-rule pt-3")}>
          <span className="font-sans text-small text-ink-2">{extra.label}</span>
          <span className="grid gap-x-0.5" style={cols}>
            {Array.from({ length: extra.count }, (_, c) => (
              <i key={c} className="block h-2 rounded-[1px] border border-ink-3" />
            ))}
          </span>
          <span className="text-right tabular-nums text-ink">{extra.count}</span>
        </div>
        <div className={cn(LINE, "mt-3 border-t border-rule-2 pt-2")}>
          <span className="font-sans text-small font-medium text-ink">Prompts</span>
          <span />
          <span className="text-right font-medium tabular-nums text-ink">{total}</span>
        </div>
      </div>
    </div>
  );
}
