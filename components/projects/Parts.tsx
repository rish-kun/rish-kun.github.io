import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Project, ProjectNumber } from "@/content/projects";
import { areaLabels } from "@/content/projects";
import { Arrow, Grid, Meta, Status, cx } from "@/components/ui";
import { Horizon } from "@/components/site/Horizon";
import { fmt, shortMonthYear, type ProjectActivity } from "./commits";

/** "SIMD (NEON / AVX2)" → "SIMD" */
export const shortStack = (s: string) => s.replace(/\s*\(.*\)$/, "");

/** Public or private, as a status dot. Public takes the cool end of the line. */
export function Visibility({ project }: { project: Project }) {
  return project.visibility === "public" ? (
    <Status tone="cool">Public</Status>
  ) : (
    <Status>Private</Status>
  );
}

export function projectLabel(p: Project): string {
  return `${areaLabels[p.area]} · ${p.year}`;
}

/** A labelled block: label in the rail (columns 1–3), content from column 4. */
export function Block({
  label,
  as = "h3",
  wide,
  aside,
  className,
  children,
}: {
  label: string;
  /** Heading level of the label; h3 inside a section, h2 when the block stands alone. */
  as?: "h2" | "h3";
  /** Let the content run to column 12 (figures, tables). */
  wide?: boolean;
  /** Columns 10–12, beside the content. Follows it on narrow screens. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Grid className={cx("pj-block reveal", wide && "pj-block--wide", className)}>
      <Meta as={as} className="pj-block-label">
        {label}
      </Meta>
      <div className="pj-block-body">{children}</div>
      {aside ? <div className="pj-block-aside">{aside}</div> : null}
    </Grid>
  );
}

/** The measured figures for a project, in one ruled band. */
export function Numbers({ items, className }: { items: ProjectNumber[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <dl className={cx("pj-numbers reveal", className)} style={{ "--n": items.length } as CSSProperties}>
      {items.map((n) => (
        <div key={n.label}>
          <dt>{n.label}</dt>
          <dd>{n.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * One of the home stage's interface cards, shown on its own project page. The
 * card is a link to that same page, so here it is inert and described by the
 * caption instead; the "sample data" badge stays on the card.
 */
export function InterfaceStage({
  caption,
  notes,
  chipBelow,
  children,
}: {
  caption: string;
  /** The card's annotation chip hangs under it, so the notes need room on narrow screens. */
  chipBelow?: boolean;
  notes: { label: string; text: string }[];
  children: ReactNode;
}) {
  return (
    <figure className={cx("pj-stage reveal", chipBelow && "pj-stage--chip-below")}>
      <div className="stage">
        <div className="stage-art" aria-hidden="true">
          <div className="stage-ripples" />
          <div className="stage-glow" />
          <Horizon className="stage-line" />
        </div>
        <div className="pj-stage-grid">
          <div className="pj-stage-card" inert>
            {children}
          </div>
          <dl className="pj-stage-notes">
            {notes.map((n) => (
              <div key={n.label}>
                <dt>{n.label}</dt>
                <dd>{n.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <figcaption className="meta">{caption}</figcaption>
    </figure>
  );
}

/** A project's own commits by month: a small bar per month and the totals. */
export function Activity({ activity }: { activity: ProjectActivity }) {
  const max = Math.max(...activity.months.map((m) => m.commits));
  const range =
    activity.first === activity.last
      ? shortMonthYear(activity.first)
      : `${shortMonthYear(activity.first)} to ${shortMonthYear(activity.last)}`;
  return (
    <div className="pj-activity">
      <span
        className="pj-spark"
        role="img"
        aria-label={`Commits by month, ${range}.`}
        style={{ "--n": activity.months.length } as CSSProperties}
      >
        {activity.months.map((m) => (
          <i key={m.month} style={{ height: m.commits > 0 ? `max(2px, ${(m.commits / max) * 100}%)` : "1px" }} />
        ))}
      </span>
      <span>
        {fmt(activity.total)} commits, {range}
      </span>
    </div>
  );
}

/** Previous and next project, in the order of the index. */
export function Pager({ prev, next }: { prev?: Project; next?: Project }) {
  return (
    <nav className="pj-pager" aria-label="More projects">
      {prev ? (
        <Link href={`/projects/${prev.slug}/`} className="pj-pager-prev">
          <Meta>Previous</Meta>
          <span>
            <span className="arrow arrow--back" aria-hidden="true">
              ←
            </span>{" "}
            {prev.name}
          </span>
        </Link>
      ) : (
        <span />
      )}
      <Link href="/projects/" className="pj-pager-all more">
        All projects
      </Link>
      {next ? (
        <Link href={`/projects/${next.slug}/`} className="pj-pager-next">
          <Meta>Next</Meta>
          <span>
            {next.name} <Arrow />
          </span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** A plain data table with a caption, for measured results. */
export function DataTable({
  caption,
  head,
  rows,
  numeric,
  mark,
}: {
  caption: string;
  head: string[];
  rows: string[][];
  /** Column indexes set in tabular figures and right-aligned. */
  numeric?: number[];
  /** Row index to set in the main colour (the figure quoted elsewhere). */
  mark?: number;
}) {
  const num = (i: number) => (numeric?.includes(i) ? "is-num" : undefined);
  return (
    <>
      <p className="pj-table-cap">{caption}</p>
      <div className="pj-table" role="region" aria-label={caption} tabIndex={0}>
        <table aria-label={caption}>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={num(i)}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r[0]} className={ri === mark ? "is-marked" : undefined}>
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row">
                    {c}
                  </th>
                ) : (
                  <td key={i} className={num(i)}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
        </table>
      </div>
    </>
  );
}
