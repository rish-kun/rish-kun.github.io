import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { Caption, WIDE } from "./Figure";

type Align = "left" | "right";

/**
 * A numbered data table. The first column is text; every other column is
 * right-aligned mono with tabular numerals unless `align` says otherwise.
 * It scrolls sideways inside its own box on small screens (tables with more
 * than four columns say so), so put the columns that matter first.
 *
 *   <DataTable n={1} caption="…" head={["Model", "Recall"]} rows={[["a", "0.133"]]} />
 */
export function DataTable({
  n,
  caption,
  head,
  rows,
  align,
  wide,
}: {
  n: number;
  caption: ReactNode;
  head: string[];
  rows: ReactNode[][];
  align?: Align[];
  wide?: boolean;
}) {
  const a = (i: number): Align => align?.[i] ?? (i === 0 ? "left" : "right");
  const captionId = `table-${n}-caption`;
  const edge = (i: number) => (i === head.length - 1 ? "" : "pr-6");

  return (
    <figure id={`table-${n}`} className={cn("my-8 scroll-mt-8", wide && WIDE)}>
      <div className="overflow-x-auto" role="region" aria-labelledby={captionId} tabIndex={0}>
        <table className="w-full border-collapse text-body">
          <thead>
            <tr>
              {head.map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap border-b border-rule-2 pb-2 font-mono text-mono font-normal text-ink-3",
                    a(i) === "right" ? "text-right" : "text-left",
                    edge(i),
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th
                      key={i}
                      scope="row"
                      className={cn("whitespace-nowrap border-b border-rule py-2.5 text-left font-normal", edge(i))}
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={i}
                      className={cn(
                        "whitespace-nowrap border-b border-rule py-2.5",
                        a(i) === "right" ? "text-right font-mono text-small tabular-nums" : "text-left text-ink-2",
                        edge(i),
                      )}
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {head.length > 4 ? (
        <p className="mt-2 font-mono text-mono text-ink-3 sm:hidden" aria-hidden="true">
          {head.length} columns · scroll sideways →
        </p>
      ) : null}
      <Caption id={captionId} label={`Table ${n}`}>
        {caption}
      </Caption>
    </figure>
  );
}

/** A cell value that misses the stated bar. Say what the colour means in the caption. */
export function Miss({ children }: { children: ReactNode }) {
  return <span className="font-medium text-accent">{children}</span>;
}
