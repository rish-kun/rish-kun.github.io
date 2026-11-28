import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Project, ProjectTable } from "@/content/types";
import { type Activity, formatCount, monthLabel, monthRange } from "@/lib/timeline";

/** "How it works" as numbered steps: a Mincho numeral, a short title, one paragraph. */
export function Steps({ items, titles }: { items: string[]; titles?: string[] }) {
  return (
    <ol role="list" className="[&>li:first-child]:border-t-0 [&>li:first-child]:pt-0">
      {items.map((text, i) => (
        <li key={text} className="border-t border-rule py-6 md:grid md:grid-cols-9 md:gap-x-6">
          <span aria-hidden="true" className="num mb-1 block font-serif text-[20px] font-medium leading-7 text-ink-3 md:col-span-1 md:mb-0">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 md:col-span-8">
            {titles?.[i] ? <h3 className="t-row">{titles[i]}</h3> : null}
            <p className={cx("max-w-measure text-ink-2 [text-wrap:pretty]", titles?.[i] && "mt-1")}>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** A table of real numbers. Scrolls sideways inside itself on narrow screens. */
export function DataTable({ table, n }: { table: ProjectTable; n: number }) {
  return (
    <figure>
      <div
        role="region"
        aria-label={`Table ${n}`}
        tabIndex={0}
        className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        <table className="w-full min-w-[520px] border-collapse text-left text-[14px] leading-6">
          <thead>
            <tr className="border-b border-rule-2">
              {table.head.map((h, c) => (
                <th
                  key={h}
                  scope="col"
                  className={cx(
                    "whitespace-nowrap py-2 pr-6 text-[13px] font-normal leading-5 text-ink-3 last:pr-0",
                    table.numeric?.includes(c) && "text-right",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.join("|")} className="border-b border-rule">
                {row.map((value, c) => {
                  const className = cx(
                    "py-2.5 pr-6 align-baseline last:pr-0",
                    c === 0 ? "font-normal text-ink" : "text-ink-2",
                    table.numeric?.includes(c) && "num whitespace-nowrap text-right",
                    table.mono?.includes(c) && "font-mono text-[12.5px]",
                  );
                  return c === 0 ? (
                    <th key={c} scope="row" className={className}>
                      {value}
                    </th>
                  ) : (
                    <td key={c} className={className}>
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="t-small mt-3 max-w-measure [text-wrap:pretty]">
        <b className="font-medium text-ink-2">Table {n}.</b> {table.caption}
      </figcaption>
    </figure>
  );
}

/** Commits per month for one project, from the commit record. */
export function ActivityStrip({ activity, asOf }: { activity: Activity; asOf: string }) {
  const max = Math.max(1, ...activity.months.map((m) => m.commits));
  const few = activity.months.length <= 12;
  return (
    <div>
      <p>
        <span className="num text-ink">{formatCount(activity.commits)}</span> default-branch{" "}
        {activity.commits === 1 ? "commit" : "commits"}, {monthRange(activity.from, activity.to)}
      </p>
      <div
        role="img"
        aria-label={`Commits per month: ${activity.months.map((m) => `${monthLabel(m.month)} ${m.commits}`).join(", ")}`}
        className={cx("mt-3 flex h-12 items-end border-b border-rule-2", few ? "max-w-[280px] gap-1.5" : "max-w-[420px] gap-[2px]")}
      >
        {activity.months.map((m) => (
          <span
            key={m.month}
            className={cx("min-w-0 flex-1 rounded-t-[1px]", m.commits ? "bg-ink-3" : "bg-transparent", few && "max-w-6")}
            style={{ height: m.commits ? `${Math.max((m.commits / max) * 100, 4)}%` : 0 }}
          />
        ))}
      </div>
      <p className="t-small mt-2">
        From the <Link href="/projects/#record" className="link text-ink-2">commit record</Link>
        {asOf ? `, as exported ${asOf}` : ""}.
      </p>
    </div>
  );
}

/** Previous and next project, with the way back to the list in the margin. */
export function ProjectPager({ prev, next }: { prev?: Project; next?: Project }) {
  const side = (p: Project, dir: "prev" | "next"): ReactNode => (
    <Link
      href={`/projects/${p.slug}/`}
      className={cx("group/pager block py-1", dir === "next" && "sm:text-right")}
    >
      <span className="block text-[13px] leading-5 text-ink-3">
        {dir === "prev" ? "← Previous" : "Next →"}
      </span>
      <span className="t-row block transition-colors duration-fast ease-site group-hover/pager:text-accent">{p.name}</span>
    </Link>
  );
  return (
    <nav aria-label="More projects" className="grid-12 border-t border-rule pb-12 pt-8 md:pb-18">
      <div className="mb-6 md:col-span-3 md:mb-0">
        <Link
          href="/projects/"
          className="group/arrow inline-flex items-baseline gap-1.5 text-[14px] leading-6 text-ink-2 transition-colors duration-fast ease-site hover:text-accent"
        >
          <span aria-hidden="true" className="inline-block transition-transform duration-move ease-site group-hover/arrow:-translate-x-[3px]">
            ←
          </span>
          All projects
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 md:col-span-9">
        <div>{prev ? side(prev, "prev") : null}</div>
        <div>{next ? side(next, "next") : null}</div>
      </div>
    </nav>
  );
}
