import type { Project } from "@/content/projects";
import { projectHref } from "@/content/projects";
import type { ProjectListing, ProjectTable } from "@/content/project-details";
import { A, Figure, RichText } from "@/components/ui";
import s from "./projects.module.css";

/** "How it works": one numbered row per mechanism, each with its own anchor (#how-1 …). */
export function Mechanisms({ how, steps }: { how: readonly string[]; steps?: readonly string[] }) {
  return (
    <ol className={s.mech}>
      {how.map((text, i) => (
        <li key={i} id={`how-${i + 1}`}>
          <h3 className={s.mechHead}>
            <span className="mono" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            {steps?.[i] ?? `Part ${i + 1}`}
          </h3>
          <p className={s.mechText}>
            <RichText>{text}</RichText>
          </p>
        </li>
      ))}
    </ol>
  );
}

/** A ruled data table with a "Table n" caption. Scrolls sideways on narrow screens. */
export function DataTable({ table, label }: { table: ProjectTable; label: string }) {
  return (
    <Figure
      bare
      label={label}
      caption={
        <>
          {table.title}.{table.caption ? <> <RichText>{table.caption}</RichText></> : null}
        </>
      }
    >
      <div className={s.scroll} role="region" aria-label={table.title} tabIndex={0}>
        <table className={s.table}>
          <thead>
            <tr>
              {table.head.map((h, i) => (
                <th key={h} scope="col" className={table.numeric?.includes(i) ? s.numCell : undefined}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, i) => (
                  <td key={i} className={table.numeric?.includes(i) ? s.numCell : undefined}>
                    <RichText>{cell}</RichText>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  );
}

export function Listing({ listing, label }: { listing: ProjectListing; label: string }) {
  return (
    <Figure
      label={label}
      caption={
        <>
          {listing.title}.{listing.caption ? <> <RichText>{listing.caption}</RichText></> : null}
        </>
      }
    >
      <pre className={s.listing} tabIndex={0}>
        <code>{listing.code}</code>
      </pre>
    </Figure>
  );
}

/** Previous and next project, in the order of content/projects.ts. */
export function Pager({ prev, next }: { prev?: Project; next?: Project }) {
  return (
    <nav className={s.pager} aria-label="More projects">
      {prev ? (
        <A href={projectHref(prev.slug)}>
          <span className={s.pagerLabel}>← Previous</span>
          <span className={`${s.pagerTitle} draw`}>{prev.title}</span>
          <span className={s.pagerText}>{prev.summary}</span>
        </A>
      ) : null}
      {next ? (
        <A href={projectHref(next.slug)} data-next="">
          <span className={s.pagerLabel}>Next →</span>
          <span className={`${s.pagerTitle} draw`}>{next.title}</span>
          <span className={s.pagerText}>{next.summary}</span>
        </A>
      ) : null}
    </nav>
  );
}
