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

/** Punctuation that belongs to the number beside it: "(" before one, ")" or "," after one. */
const OPENS = /[([“‘]+$/;
const CLOSES = /^[)\].,;:!?”’]+/;

/**
 * A line of copy whose numbers carry their sources. A number in braces
 * ("takes {~10.9 ms}") becomes a receipt, and it has to be the `value` of
 * one of the project's sourced numbers: an unknown one stops the build, so
 * a line can never show a number the site has no source for.
 *
 * A receipt is a box, and a browser will break a line on either side of
 * one, so a bracket or a full stop next to it is kept on its line.
 */
export function Sourced({ text, numbers }: { text: string; numbers: Metric[] }) {
  const parts = text.split(/\{([^}]+)\}/);
  // Words between receipts, less the punctuation that the receipts on either side keep.
  const words = (i: number) => {
    let part = parts[i];
    if (i > 0) part = part.replace(CLOSES, "");
    if (i < parts.length - 1) part = part.replace(OPENS, "");
    return part;
  };
  return parts.map((part, i) => {
    if (i % 2 === 0) {
      const plain = words(i);
      return plain ? <Unbroken key={i}>{plain}</Unbroken> : null;
    }
    const metric = numbers.find((m) => m.value === part);
    if (!metric) throw new Error(`No sourced number "${part}" behind the line: ${text}`);
    const open = parts[i - 1].match(OPENS)?.[0];
    const close = parts[i + 1].match(CLOSES)?.[0];
    const fact = (
      <Fact key={i} source={metric.source}>
        {part}
      </Fact>
    );
    return open || close ? (
      <span key={i} className="kit-nb">
        {open}
        {fact}
        {close}
      </span>
    ) : (
      fact
    );
  });
}

/** Constraint, choice, evidence: the three lines of a decision record, the same wherever one is shown. */
export function RecordRows({ record, numbers }: { record: DecisionRecord; numbers: Metric[] }) {
  const lines: [string, string][] = [
    ["Constraint", record.constraint],
    ["Choice", record.choice],
    ["Evidence", record.evidence],
  ];
  return (
    <dl className="rec">
      {lines.map(([label, text]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <Sourced text={text} numbers={numbers} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Where a record's evidence can be checked. `base` turns a page's own anchors into links to that page. */
export function RecordLinks({ record, base = "" }: { record: DecisionRecord; base?: string }) {
  return (
    <p className="rec-links">
      {record.links.map((l) => {
        const href = l.href.startsWith("#") ? base + l.href : l.href;
        return (
          <TextLink key={l.href} href={href}>
            {l.label}
            {href.startsWith("/") ? " →" : ""}
          </TextLink>
        );
      })}
    </p>
  );
}

/** A project page's decision record: the choice as its title, then constraint, choice, evidence and where to check them. */
export function Decision({ record, numbers }: { record: DecisionRecord; numbers: Metric[] }) {
  return (
    <section className="pj-panel pj-dec" aria-labelledby="decision">
      <h2 id="decision">
        <span className="pj-dec-k">Decision record</span>
        <span className="sr-only">: </span>
        {record.title}
      </h2>
      <RecordRows record={record} numbers={numbers} />
      <RecordLinks record={record} />
    </section>
  );
}
