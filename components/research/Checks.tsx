import type { CSSProperties, ReactNode } from "react";

export interface CheckValue {
  /** What was measured: "recall", "false hits". */
  label: string;
  value: string;
  /** Leave out for a value that is reported but not judged (a threshold, a count). */
  pass?: boolean;
}

export interface CheckRow {
  /** What is being checked: a model, a build, a configuration. */
  name: string;
  values: CheckValue[];
}

interface Props {
  /** The verdict in a few words: "0 of 3 models clear the bar". */
  summary: ReactNode;
  /** The bar itself, as one sentence. */
  bar: ReactNode;
  rows: CheckRow[];
  /** Names the block for screen readers. */
  label?: string;
}

/**
 * A result written the way a CI run lists its checks: one row per thing
 * measured, each value marked against the stated bar. A row passes only when
 * every judged value in it passes. Pass and fail are told apart by the mark
 * and by hidden text, never by colour alone.
 */
export function Checks({ summary, bar, rows, label = "Result" }: Props) {
  return (
    <section className="rs-checks" aria-label={label}>
      <div className="rs-checks-h">
        <b>{summary}</b>
        <span>{bar}</span>
      </div>
      {/* --n: how many value columns the rows share. */}
      <ul style={{ "--n": Math.max(...rows.map((r) => r.values.length), 1) } as CSSProperties}>
        {rows.map((row) => {
          const ok = row.values.every((v) => v.pass !== false);
          return (
            <li key={row.name} data-pass={ok || undefined}>
              <span className="rs-check-mark" aria-hidden="true">
                {ok ? "✓" : "✕"}
              </span>
              <b>
                <span className="sr-only">{ok ? "Passes: " : "Fails: "}</span>
                {row.name}
              </b>
              <span className="rs-check-vals">
                {row.values.map((v) => (
                  <span key={v.label} data-pass={v.pass === undefined ? undefined : String(v.pass)}>
                    {v.label} <b>{v.value}</b>
                    {v.pass !== undefined && (
                      <>
                        <i aria-hidden="true">{v.pass ? "✓" : "✕"}</i>
                        <span className="sr-only">{v.pass ? " (meets the bar)" : " (fails the bar)"}</span>
                      </>
                    )}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
