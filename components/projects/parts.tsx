import type { ReactNode } from "react";
import { Table, TextLink } from "@/components/ui";
import { hueClass, type Hue } from "@/lib/kit/looks";
import type { DecisionRecord } from "./extras";

/**
 * Numbered steps on hairlines. With a `hue` the numbers are drawn like the
 * step numbers in that project's diagram, so step 3 here is box 3 up there.
 */
export function Steps({ children, label, hue }: { children: ReactNode; label: string; hue?: Hue }) {
  return (
    <ol className={`pj-steps ${hue ? hueClass(hue) : ""}`.trim()} data-keyed={hue ? "" : undefined} aria-label={label}>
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
            {l.href.startsWith("/") ? " →" : ""}
          </TextLink>
        ))}
      </p>
    </section>
  );
}
