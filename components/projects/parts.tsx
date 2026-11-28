import type { ReactNode } from "react";
import { Table } from "@/components/ui";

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

/** A figure with a caption. `label` names it for screen readers. */
export function Figure({ children, caption, label }: { children: ReactNode; caption: ReactNode; label: string }) {
  return (
    <figure className="pj-fig" aria-label={label}>
      {children}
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
