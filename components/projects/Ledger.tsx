"use client";

import { type ReactNode, useState } from "react";
import { RowList } from "@/components/ui/Rows";
import { Section } from "@/components/ui/Section";
import { cx } from "@/lib/cx";

export type LedgerRow = { slug: string; kind: string; node: ReactNode };
export type LedgerGroup = { id: string; label: string; aside?: string; rows: LedgerRow[] };

/**
 * The list of all projects, grouped, with a filter by kind. The rows are
 * rendered on the server and passed in, so without JavaScript the whole
 * list is simply shown.
 */
export function Ledger({
  groups,
  kinds,
}: {
  groups: LedgerGroup[];
  kinds: { id: string; label: string }[];
}) {
  const [kind, setKind] = useState<string | null>(null);
  const all = groups.flatMap((g) => g.rows);
  const count = (id: string | null) => (id ? all.filter((r) => r.kind === id).length : all.length);
  const options = [{ id: null as string | null, label: "All" }, ...kinds.filter((k) => count(k.id) > 0)];
  const shown = count(kind);

  return (
    <>
      <div className="grid-12 border-t border-rule py-4">
        <p id="ledger-filter" className="t-label mb-2 md:col-span-3 md:mb-0 md:leading-7">
          Show
        </p>
        <div className="md:col-span-9">
          <div role="group" aria-labelledby="ledger-filter" className="flex flex-wrap gap-2">
            {options.map((o) => {
              const on = kind === o.id;
              return (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setKind(o.id)}
                  className={cx(
                    "num rounded border px-2.5 text-[13px] leading-[26px] transition-colors duration-fast ease-site",
                    on ? "border-ink bg-ink text-bg" : "border-rule-2 text-ink-2 hover:border-accent hover:text-accent",
                  )}
                >
                  {o.label}
                  <span className={cx("ml-1.5", on ? "opacity-70" : "text-ink-3")}>{count(o.id)}</span>
                </button>
              );
            })}
          </div>
          <p className="sr-only" role="status">
            Showing {shown} of {all.length} projects
          </p>
        </div>
      </div>

      {groups.map((g) => {
        const rows = kind ? g.rows.filter((r) => r.kind === kind) : g.rows;
        if (!rows.length) return null;
        return (
          <Section key={g.id} id={g.id} label={g.label} aside={g.aside}>
            <RowList>{rows.map((r) => <LedgerItem key={r.slug}>{r.node}</LedgerItem>)}</RowList>
          </Section>
        );
      })}
    </>
  );
}

/* Rows arrive as finished <li> elements; this only keeps keys on them. */
function LedgerItem({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
