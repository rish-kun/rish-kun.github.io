import type { ReactNode } from "react";
import type { Metric } from "@/content/projects";
import { Unbroken } from "@/components/kit/Unbroken";
import { Fact, TextLink } from "@/components/ui";
import { numberId, type DecisionRecord } from "./extras";

/** Numbered steps on hairlines. The numbers sit on the project's hue, like the ones in its diagram. */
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

/** A figure on a raised panel, with an optional caption. `label` names it for screen readers. */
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
    <pre className="pj-code" tabIndex={0} role="region" aria-label="Code">
      <code>{children}</code>
    </pre>
  );
}

/** A two-column table on a raised panel: the part, and what it does. Stacks on phones. */
export function Parts({ label, rows }: { label: string; rows: { part: string; does: ReactNode }[] }) {
  return (
    <div className="pj-panel pj-parts">
      <table aria-label={label}>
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
      </table>
    </div>
  );
}

/**
 * A project's sourced numbers. Each value is a receipt: hover, focus or tap
 * it for where it comes from. Rows keep their `number-n` ids, which is where
 * a ⌘K result for a number lands.
 */
export function Numbers({ label, items }: { label: string; items: Metric[] }) {
  return (
    <ul className="pj-panel pj-nums" aria-label={label}>
      {items.map((m, n) => (
        <li key={m.value + m.label} id={numberId(n)}>
          <span className="pj-num">
            <Fact source={m.source}>{m.value}</Fact>
          </span>
          <span className="pj-num-l">
            <Unbroken>{m.label}</Unbroken>
          </span>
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
    <section className="pj-panel pj-dec" aria-labelledby="decision">
      <h2 id="decision">Decision record</h2>
      <dl>
        {lines.map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <Unbroken>{text}</Unbroken>
            </dd>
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
