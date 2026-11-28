import type { ReactNode } from "react";
import { Table, TextLink } from "@/components/ui";

/**
 * The paper side of a project page: numbered steps, a parts table and the
 * opening decision. Diagrams and everything else that counts as evidence
 * live in ./exhibits.tsx, on the pane.
 */

/** Numbered steps on hairlines. Numbers line up with the ones in the diagram beside them. */
export function Steps({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ol className="pj-steps" aria-label={label}>
      {children}
    </ol>
  );
}

/**
 * One step. `to` names the diagram node it describes (the node's `lit`
 * id): pointing at either one lights the other.
 */
export function Step({ title, to, children }: { title: string; to?: string; children: ReactNode }) {
  return (
    <li data-mark={to}>
      <div>
        <b>{title}</b>
        <p>{children}</p>
      </div>
    </li>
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

interface DecisionProps {
  constraint: ReactNode;
  choice: ReactNode;
  evidence: ReactNode;
  /** Where the evidence can be checked: sections of this page, or public URLs. */
  links: { label: string; href: string }[];
}

/**
 * The one trade-off a flagship page opens with: what forced the decision,
 * what I chose, and what the evidence showed. Every line needs a source,
 * on the pane beside it or behind one of the links.
 */
export function Decision({ constraint, choice, evidence, links }: DecisionProps) {
  const lines: [string, ReactNode][] = [
    ["Constraint", constraint],
    ["Choice", choice],
    ["Evidence", evidence],
  ];
  return (
    <div className="pj-dec">
      <p className="pj-dec-label" id="decision">
        The decision that shaped it
      </p>
      <dl aria-labelledby="decision">
        {lines.map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="pj-dec-links">
        {links.map((l) => (
          <TextLink key={l.href} href={l.href}>
            {l.label}
            {l.href.startsWith("http") ? "" : " →"}
          </TextLink>
        ))}
      </p>
    </div>
  );
}
