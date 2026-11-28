import { useId, type ReactNode } from "react";
import type { Metric } from "@/content/projects";
import { Fact, Table, TextLink } from "@/components/ui";
import type { DecisionRecord } from "./extras";
import { compactSources, type ProjectWhen } from "./when";

/** A month tag in mono ("2026.11"). Screen readers get the plain month instead. */
export function WhenTag({ when, className = "num" }: { when: ProjectWhen; className?: string }) {
  return (
    <span className={className}>
      <span aria-hidden="true">{when.tag}</span>
      <span className="sr-only">{when.label}</span>
    </span>
  );
}

/** Numbered steps on hairlines. Numbers line up with the ones in a diagram. */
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

/**
 * A figure in a frame: a mono title bar (numbered by CSS), the drawing, and
 * the caption. `label` is the title and also names it for screen readers.
 */
export function Figure({ children, caption, label }: { children: ReactNode; caption: ReactNode; label: string }) {
  const id = useId();
  return (
    <figure className="pj-fig" aria-labelledby={id}>
      <p className="pj-fig-h" id={id}>
        {label}
      </p>
      <div className="pj-fig-b">{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A box in a diagram. `n` ties it to a numbered step below. */
export function Node({ n, title, children }: { n?: number; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="pj-node" data-plain={n ? undefined : ""}>
      {n && (
        <span className="pj-n">
          <span className="sr-only">Step </span>
          {n}
        </span>
      )}
      <div>
        <b>{title}</b>
        {children && <span className="d">{children}</span>}
      </div>
    </div>
  );
}

/** The connector between two stacked nodes, with a verb beside it. */
export function Join({ children }: { children: ReactNode }) {
  return <div className="pj-join">{children}</div>;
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

/** The always-visible source line under a block of numbers: `src file, “section”; …`. */
export function Sources({ sources }: { sources: string[] }) {
  if (!sources.length) return null;
  return (
    <p className="cl-src">
      <span>src</span> {compactSources(sources).join("; ")}
    </p>
  );
}

/** Numbers as "value, what it measures" lines. Each value is a receipt. */
export function Stats({ items, label }: { items: Metric[]; label?: string }) {
  if (!items.length) return null;
  return (
    <dl className="cl-stats" aria-label={label}>
      {items.map((m) => (
        <div key={m.value + m.label}>
          <dt>
            <Fact source={m.source}>{m.value}</Fact>
          </dt>
          <dd>{m.label}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * A sentence with the numbers it states turned into receipts in place. A
 * number is matched only where it stands on its own ("10.9 ms", not the
 * "0" inside "100").
 */
function withFacts(text: string, numbers: Metric[]): { nodes: ReactNode[]; used: Metric[] } {
  const hits: { at: number; needle: string; metric: Metric }[] = [];
  for (const metric of numbers) {
    const needle = metric.value.replace(/^[~+]/, "");
    let at = text.indexOf(needle);
    while (at >= 0) {
      const before = text[at - 1] ?? " ";
      const after = text[at + needle.length] ?? " ";
      if (!/[A-Za-z0-9]/.test(before) && !/[A-Za-z0-9]/.test(after)) break;
      at = text.indexOf(needle, at + 1);
    }
    if (at >= 0 && !hits.some((h) => at < h.at + h.needle.length && h.at < at + needle.length)) {
      hits.push({ at, needle, metric });
    }
  }
  hits.sort((a, b) => a.at - b.at);
  const nodes: ReactNode[] = [];
  let from = 0;
  for (const h of hits) {
    nodes.push(text.slice(from, h.at));
    nodes.push(
      <Fact key={h.at} source={h.metric.source}>
        {h.needle}
      </Fact>,
    );
    from = h.at + h.needle.length;
  }
  nodes.push(text.slice(from));
  return { nodes, used: hits.map((h) => h.metric) };
}

/**
 * Constraint, choice, evidence: the one trade-off a flagship page opens
 * with. Numbers the evidence line states become receipts where they stand;
 * when it states none, the project's first sourced number is printed under it.
 */
export function Decision({ record, numbers }: { record: DecisionRecord; numbers: Metric[] }) {
  const evidence = withFacts(record.evidence, numbers);
  const outcome = evidence.used.length ? [] : numbers.slice(0, 1);
  const sources = [...evidence.used, ...outcome].map((m) => m.source);
  return (
    <section className="pj-dec" aria-labelledby="decision">
      <h2 id="decision">Decision record</h2>
      <dl>
        <div>
          <dt>Constraint</dt>
          <dd>{record.constraint}</dd>
        </div>
        <div>
          <dt>Choice</dt>
          <dd>{record.choice}</dd>
        </div>
        <div>
          <dt>Evidence</dt>
          <dd>
            {evidence.nodes}
            <Stats items={outcome} />
          </dd>
        </div>
      </dl>
      <div className="pj-dec-f">
        <Sources sources={sources} />
        <p className="pj-dec-links">
          {record.links.map((l) => (
            <TextLink key={l.href} href={l.href}>
              {l.label}
              {l.href.startsWith("/") ? " →" : ""}
            </TextLink>
          ))}
        </p>
      </div>
    </section>
  );
}
