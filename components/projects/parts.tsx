import type { ReactNode } from "react";
import type { Metric } from "@/content/projects";
import { addressOf } from "@/lib/handbook";
import { MarginNote, Plate, SmartLink, Spread, Table, TextLink } from "@/components/ui";
import type { DecisionRecord } from "./extras";

/* ---------- chapter page ---------- */

/**
 * A heading on the chapter page that is not a numbered section. On the
 * Projects index the numbers in the gutter belong to the projects (1.1 to
 * 1.8), so the groups they sit in carry a rule and a title but no number.
 */
export function Group({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <>
      <div className="sec-h">
        <h2>{title}</h2>
      </div>
      {note && <p className="sec-note">{note}</p>}
    </>
  );
}

/**
 * The path through a system as a row of boxes joined by arrows. On a phone
 * it is set as one line of mono text, so an index of projects stays short.
 */
export function Path({ steps, label }: { steps: string[]; label: string }) {
  return (
    <ol className="pj-path" aria-label={label}>
      {steps.map((step) => (
        <li key={step}>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- project page: the opening ---------- */

/**
 * The decision record under a flagship's opening: the constraint, the
 * choice and the evidence, with where to check them printed in the margin
 * (under the record where the margin folds).
 */
export function Decision({
  record,
  sections = {},
}: {
  record: DecisionRecord;
  /** Section id → address on this page, so a "#how-it-works" link can print "1.1.2". */
  sections?: Record<string, string>;
}) {
  const rows: [string, string][] = [
    ["Constraint", record.constraint],
    ["Choice", record.choice],
    ["Evidence", record.evidence],
  ];
  return (
    <Spread
      className="pj-dr-spread"
      margin={
        <MarginNote label="Where to check it" className="pj-check">
          <ul>
            {record.links.map((l) => {
              const no = l.href.startsWith("#") ? sections[l.href.slice(1)] : addressOf(l.href);
              return (
                <li key={l.href}>
                  <TextLink href={l.href}>{l.label}</TextLink>
                  {no && <span className="pj-no">{no}</span>}
                </li>
              );
            })}
          </ul>
        </MarginNote>
      }
    >
      <section className="pj-dr" aria-labelledby="decision-record">
        <h2 className="lab" id="decision-record">
          Decision record
        </h2>
        <dl>
          {rows.map(([label, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Spread>
  );
}

/* ---------- project page: numbers ---------- */

/**
 * Every sourced number for a project, set as a spec sheet. Numbers that
 * share a source are grouped, and the source is printed once in the margin
 * beside its group (under it where the margin folds). Hovering a number
 * lights its source.
 */
export function NumberList({ items, slug }: { items: Metric[]; slug: string }) {
  const groups: { source: string; items: Metric[] }[] = [];
  for (const m of items) {
    const at = groups.find((g) => g.source === m.source);
    if (at) at.items.push(m);
    else groups.push({ source: m.source, items: [m] });
  }
  return (
    <div className="pj-nums">
      {groups.map((g, i) => {
        const key = `n-${slug}-${i}`;
        return (
          <Spread
            key={g.source}
            margin={
              <MarginNote kind="src" label="Source">
                <span className="slip-line" data-rk={key}>
                  <b>{g.items.map((m) => m.value).join(" · ")}</b>
                  {g.source}
                </span>
              </MarginNote>
            }
          >
            <dl className="pj-num">
              {g.items.map((m) => (
                <div key={m.value + m.label} data-rk={key}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </Spread>
        );
      })}
    </div>
  );
}

/* ---------- project page: links ---------- */

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Outside links as leader lines: the label, a dotted leader, the address. */
export function LinkLines({ links, label }: { links: { label: string; href: string }[]; label: string }) {
  return (
    <ul className="pj-links" aria-label={label}>
      {links.map((l) => (
        <li key={l.href}>
          <SmartLink href={l.href}>
            {l.label} <span aria-hidden="true">↗</span>
          </SmartLink>
          <i aria-hidden="true" />
          <span className="pj-url">{bare(l.href)}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- write-ups: steps, tables, code ---------- */

/** Numbered steps on hairlines. The numbers match the callouts in the figure above them. */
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

/* ---------- figures: line-drawn plates ---------- */

interface FigureProps {
  children: ReactNode;
  /** "Fig. 1.2a". Printed before the caption. */
  fig: string;
  caption: ReactNode;
  /** Names the drawing for screen readers. */
  label: string;
  /** Run across the text column and the margin. */
  wide?: boolean;
  /** Sources for the numbers printed inside the drawing, for the margin. */
  sources?: { value: string; source: string }[];
}

/**
 * A drawing in a ruled plate with a numbered caption. A number printed
 * inside a drawing cannot carry its own receipt, so its source goes in
 * `sources` and is printed in the margin beside the plate.
 */
export function Figure({ children, fig, caption, label, wide, sources }: FigureProps) {
  const plate = (
    <Plate alt={label} label={fig} caption={caption} wide={wide}>
      {children}
    </Plate>
  );
  if (!sources?.length) return plate;
  return (
    <Spread
      className="pj-fig-spread"
      margin={
        <MarginNote kind="src" label={sources.length > 1 ? "Sources" : "Source"}>
          {sources.map((s) => (
            <span className="slip-line" key={s.value}>
              <b>{s.value}</b>
              {s.source}
            </span>
          ))}
        </MarginNote>
      }
    >
      {plate}
    </Spread>
  );
}

/** A box in a drawing. `n` is its callout number, matched by a numbered step below. */
export function Node({ n, title, children }: { n?: number; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="pj-node" data-plain={n ? undefined : ""}>
      {n && <Callout n={n} />}
      <div>
        <b>{title}</b>
        {children && <span className="d">{children}</span>}
      </div>
    </div>
  );
}

/** A callout number, as printed on a drawing and beside the step that explains it. */
export function Callout({ n }: { n: number }) {
  return (
    <span className="pj-n">
      <span className="sr-only">Step </span>
      {n}
    </span>
  );
}

/** The arrow between two stacked boxes, with a verb beside it. */
export function Join({ children }: { children: ReactNode }) {
  return <div className="pj-join">{children}</div>;
}

/** A dashed frame around the boxes that share a place, with its label. */
export function Zone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pj-zone">
      <p className="pj-zone-h">{title}</p>
      {children}
    </div>
  );
}
