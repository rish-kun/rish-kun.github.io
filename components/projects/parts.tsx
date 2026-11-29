import type { ReactNode } from "react";
import type { Metric, ProjectLink } from "@/content/projects";
import { sourceLink } from "@/lib/sources";
import { Icon, type KitIconName } from "@/components/kit";
import { SmartLink, Table, TextLink } from "@/components/ui";
import { numberId, type DecisionRecord } from "./extras";

/** Numbered steps on hairlines. The numbers are drawn like the ones in the kit diagrams, in the project's hue. */
export function Steps({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ol className="pj-steps" aria-label={label}>
      {children}
    </ol>
  );
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li>
      <div>
        <b>{title}</b>
        <p>{children}</p>
      </div>
    </li>
  );
}

/** A figure, with an optional caption. `label` names it for screen readers. */
export function Figure({ children, caption, label }: { children: ReactNode; caption?: ReactNode; label: string }) {
  return (
    <figure className="pj-fig" aria-label={label}>
      {children}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function Code({ children }: { children: string }) {
  return (
    <pre className="pj-code" tabIndex={0}>
      <code>{children}</code>
    </pre>
  );
}

/** A two-column table: the part, and what it does. Stacks on phones. */
export function Parts({ label, rows }: { label: string; rows: { part: string; does: ReactNode }[] }) {
  return (
    <div className="pj-parts">
      <Table stack label={label}>
        <thead className="sr-only">
          <tr>
            <th scope="col">Part</th>
            <th scope="col">What it does</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.part}>
              <th scope="row">{r.part}</th>
              <td>{r.does}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

/** Where a number comes from: a link when the source is public, text when it is private. */
function Source({ source }: { source: string }) {
  const link = sourceLink(source);
  if (!link) return <>{source}</>;
  return (
    <SmartLink href={link.href}>
      {source}
      {/* A word joiner, so the glyph never wraps onto a line of its own. */}
      {"\u2060"}
      <Icon name={link.href.startsWith("/now") ? "arrow" : "ext"} size={11} />
    </SmartLink>
  );
}

/**
 * Every sourced number for a project: the value, what it measures, and where
 * it comes from. Row ids are the anchors ⌘K lands on. When every row has the
 * same source it is named once, under the table, instead of on each row.
 */
export function Numbers({ label, rows }: { label: string; rows: Metric[] }) {
  const shared = rows.length > 1 && rows.every((m) => m.source === rows[0].source) ? rows[0].source : null;
  return (
    <div className="pj-nums">
      <Table stack label={label}>
        <thead className="sr-only">
          <tr>
            <th scope="col">Number</th>
            <th scope="col">{shared ? "What it measures" : "What it measures, and the source"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m, n) => (
            <tr key={m.value + m.label} id={numberId(n)}>
              <th scope="row">{m.value}</th>
              <td>
                <span className="pj-num-l">{m.label}</span>
                {!shared && (
                  <span className="pj-num-src">
                    <span className="sr-only">Source: </span>
                    <Source source={m.source} />
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      {shared && (
        <p className="pj-num-src pj-num-all">
          Source: <Source source={shared} />
        </p>
      )}
    </div>
  );
}

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");
/** The glyph for a project link: the GitHub mark for a repository, a link for anything else. */
export const linkIcon = (href: string): KitIconName => (/^https?:\/\/github\.com\//.test(href) ? "github" : "link");

/** A public project's links, as one sheet: each row is the link, with its address beside it. */
export function LinkSheet({ links, label }: { links: ProjectLink[]; label: string }) {
  return (
    <ul className="pj-links" aria-label={label}>
      {links.map((l) => (
        <li key={l.href}>
          <SmartLink href={l.href}>
            <Icon name={linkIcon(l.href)} size={16} />
            <b>{l.label}</b>
            <span className="pj-links-u">{bare(l.href)}</span>
            <Icon name="ext" size={12} className="pj-links-go" />
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

/** Constraint, choice, evidence: the one trade-off a flagship page leads with. */
export function Decision({ record }: { record: DecisionRecord }) {
  const lines: [string, string][] = [
    ["Constraint", record.constraint],
    ["Choice", record.choice],
    ["Evidence", record.evidence],
  ];
  return (
    <section className="pj-dec" aria-labelledby="decision">
      <h2 id="decision">Decision record</h2>
      <dl>
        {lines.map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="pj-dec-links">
        {record.links.map((l) => (
          <TextLink key={l.href} href={l.href}>
            {l.label}
            {!/^https?:/.test(l.href) && <Icon name="arrow" size={12} className="pj-dec-go" />}
          </TextLink>
        ))}
      </p>
    </section>
  );
}
