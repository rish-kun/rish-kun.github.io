import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

export type StatusTone = "ok" | "warn" | "bad";

interface ExhibitProps {
  /** Mono title: a command, a file name, a path. */
  title: ReactNode;
  /** Makes the title a link (to the project page, the file on GitHub). */
  href?: string;
  /** Method badge. Only for a real HTTP endpoint, or the one joke on Contact. */
  method?: "GET" | "POST";
  /** Quiet text on the right of the header. */
  note?: ReactNode;
  /** A status on the right instead of a note, e.g. { tone: "ok", label: "200 OK" }. */
  status?: { tone: StatusTone; label: string };
  /** Where this comes from. Printed under the exhibit, so nothing depends on hover. */
  source?: ReactNode;
  /** A plain line under the exhibit that is not a source (why there is no link, what a tab means). */
  footnote?: ReactNode;
  id?: string;
  children: ReactNode;
}

/**
 * One real artefact in the pane: a header that says what it is, the thing
 * itself, and a footer that names its source. Bodies are the components
 * below (`ExBody`, `Code`, `Fields`, `Receipts`, `Bars`) or `Tabs`.
 */
export function Exhibit({ title, href, method, note, status, source, footnote, id, children }: ExhibitProps) {
  return (
    <figure className="ex" id={id}>
      <figcaption className="ex-h">
        {method && (
          <span className="method" data-method={method}>
            {method}
          </span>
        )}
        {href ? (
          <SmartLink className="ex-t" href={href}>
            {title}
          </SmartLink>
        ) : (
          <span className="ex-t">{title}</span>
        )}
        {status ? (
          <span className="ex-n status" data-tone={status.tone}>
            {status.label}
          </span>
        ) : (
          note && <span className="ex-n">{note}</span>
        )}
      </figcaption>
      {children}
      {source && (
        <p className="ex-f">
          <b>Source</b> {source}
        </p>
      )}
      {footnote && <p className="ex-f">{footnote}</p>}
    </figure>
  );
}

/** Padded body. `flush` drops the padding for a list that draws its own rows. */
export function ExBody({ children, flush }: { children: ReactNode; flush?: boolean }) {
  return (
    <div className="ex-b" data-flush={flush || undefined}>
      {children}
    </div>
  );
}

/** `lit` gives a line an id a <Mark> in the prose can point at. */
const litProps = (lit?: string) => (lit ? { id: `lit-${lit}`, "data-lit": lit } : {});

/** Code or terminal output. Children are <Ln> lines. */
export function Code({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <pre className="code" aria-label={label}>
      <code>{children}</code>
    </pre>
  );
}

/** One line of <Code>. Tones: `c` comment, `p` prompt, `hl` marked, `bad` error. */
export function Ln({ children, lit, tone }: { children?: ReactNode; lit?: string; tone?: "c" | "p" | "hl" | "bad" }) {
  return (
    <span className={tone ? `ln ${tone}` : "ln"} {...litProps(lit)}>
      {children ?? " "}
      {"\n"}
    </span>
  );
}

export interface FieldItem {
  name: ReactNode;
  value: ReactNode;
  /** Second, quieter line under the value (prose kind only). */
  note?: ReactNode;
  lit?: string;
}

/**
 * Key → value rows. Default is mono on both sides (a schema, a config);
 * `kind="prose"` sets the value in the text face (a card of facts).
 * `cols={2}` runs short pairs in two columns.
 */
export function Fields({ items, kind, cols, label }: { items: FieldItem[]; kind?: "prose"; cols?: 2; label?: string }) {
  return (
    <dl className="fields" data-kind={kind} data-cols={cols} aria-label={label}>
      {items.map((f, i) => (
        <div key={i} {...litProps(f.lit)}>
          <dt>{f.name}</dt>
          <dd>
            {f.value}
            {f.note && <small>{f.note}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface ReceiptItem {
  value: string;
  label: ReactNode;
  /** Where the number comes from. Printed in mono under the label. */
  source?: ReactNode;
  /** A quiet line between the label and the source (whose number it is). */
  who?: ReactNode;
  lit?: string;
}

/** Numbers with what they measure and where they come from. The receipt, printed. */
export function Receipts({ items, label }: { items: ReceiptItem[]; label?: string }) {
  return (
    <dl className="receipts" aria-label={label}>
      {items.map((r, i) => (
        <div key={i} {...litProps(r.lit)}>
          <dt>{r.value}</dt>
          <dd>
            {r.label}
            {r.who && <span className="who">{r.who}</span>}
            {r.source && <span className="src">{r.source}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface BarItem {
  label: string;
  /** Shown on the right, already formatted. */
  value: string;
  /** 0–1, on a linear scale. */
  share: number;
  /** The marked bar. One per chart. */
  current?: boolean;
  lit?: string;
}

/** Horizontal bars on a linear scale, each with its value printed. */
export function Bars({ items, label }: { items: BarItem[]; label: string }) {
  return (
    <dl className="bars" aria-label={label}>
      {items.map((b) => (
        <div key={b.label} className={b.current ? "cur" : undefined} {...litProps(b.lit)}>
          <dt>{b.label}</dt>
          <span className="track" aria-hidden="true">
            <i style={{ width: `${Math.max(0, Math.min(1, b.share)) * 100}%` }} />
          </span>
          <dd>{b.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The one-line conclusion under a table of results. */
export function Verdict({ lead, children, lit }: { lead?: string; children: ReactNode; lit?: string }) {
  return (
    <p className="verdict" {...litProps(lit)}>
      {lead && <b>{lead} </b>}
      {children}
    </p>
  );
}
