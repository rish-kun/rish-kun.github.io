import type { ReactNode } from "react";
import type { Block, Inline as InlineText } from "@/content/research";
import { cx } from "@/lib/cx";
import { FigureBody } from "./Figures";
import { Inline, noteId, noteRefId } from "./Inline";

/**
 * The long-form reading layout.
 *
 * The body is 9 columns wide. Text keeps to the first six (548px, the
 * reading measure); notes sit in the last three on wide screens and drop
 * under their paragraph below 1168px. Tables and figures use all nine.
 * Sections, notes, tables and figures are numbered here, in order.
 */

/** Space above a block, from what comes before it. */
function gap(block: Block, prev: Block | undefined) {
  if (!prev) return "";
  if (block.kind === "heading") return block.level === 3 ? "mt-12" : "mt-12 md:mt-18";
  if (prev.kind === "heading") return "mt-4";
  const set = (b: Block) => b.kind === "table" || b.kind === "figure" || b.kind === "code";
  if (set(block) || set(prev) || block.kind === "quote" || prev.kind === "quote") return "mt-8";
  if (block.kind === "note" || prev.kind === "note") return "mt-6";
  return "mt-4";
}

/** A row of the body: text in the reading measure, an optional note beside it. */
function Line({ children, note, className }: { children: ReactNode; note?: ReactNode; className?: string }) {
  return (
    <div className={cx("lg:grid lg:grid-cols-9 lg:gap-x-6", className)}>
      <div className="max-w-prose lg:col-span-6 lg:max-w-none">{children}</div>
      {note}
    </div>
  );
}

function Sidenote({ n, text }: { n: number; text: InlineText }) {
  return (
    <p
      id={noteId(n)}
      role="note"
      className={cx(
        "scroll-mt-24 text-ink-2 [text-wrap:pretty]",
        /* under the paragraph */
        "mt-3 max-w-prose border-l border-rule-2 pl-4 text-[14px] leading-[22px]",
        /* in the margin */
        "lg:col-span-3 lg:mt-[5px] lg:max-w-none lg:self-start lg:border-l-0 lg:border-t lg:pl-0 lg:pt-2 lg:text-[13px] lg:leading-5",
      )}
    >
      <a
        href={`#${noteRefId(n)}`}
        aria-label={`Note ${n}, back to the text`}
        className="num mr-2 font-medium text-accent no-underline hover:underline"
      >
        {n}
      </a>
      <Inline text={text} />
    </p>
  );
}

function Caption({ label, children, id }: { label?: string; children: ReactNode; id?: string }) {
  return (
    <figcaption id={id} className="t-small mt-3 max-w-prose [text-wrap:pretty]">
      {label ? <b className="mr-2 font-medium text-ink">{label}</b> : null}
      {children}
    </figcaption>
  );
}

function Table({ block, n }: { block: Extract<Block, { kind: "table" }>; n: number }) {
  const numeric = new Set(block.numeric ?? []);
  const mono = new Set(block.mono ?? [0]);
  const captionId = `table-${n}`;
  return (
    <figure>
      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        <table
          className={cx(
            "num w-full border-collapse text-[14px] leading-5",
            block.head.length > 3 ? "min-w-[560px]" : "min-w-[320px]",
          )}
        >
          <thead>
            <tr className="border-b border-ink">
              {block.head.map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  className={cx(
                    "py-2 align-bottom text-[13px] font-normal text-ink-3",
                    i > 0 && "pl-6",
                    numeric.has(i) ? "text-right" : "text-left",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row.join("|")} className="border-b border-rule">
                {row.map((cell, i) => {
                  const cls = cx(
                    "py-3 align-baseline",
                    i > 0 && "pl-6",
                    numeric.has(i) ? "whitespace-nowrap text-right" : "text-left",
                    i === 0 ? "text-ink" : numeric.has(i) ? "text-ink" : "text-ink-2",
                    mono.has(i) && "font-mono text-[13px]",
                  );
                  return i === 0 ? (
                    <th key={i} scope="row" className={cx(cls, "font-normal")}>
                      {cell}
                    </th>
                  ) : (
                    <td key={i} className={cls}>
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Caption id={captionId} label={`Table ${n}`}>
        {block.caption ? <Inline text={block.caption} /> : null}
      </Caption>
    </figure>
  );
}

function Code({ block }: { block: Extract<Block, { kind: "code" }> }) {
  const lines = block.code.split("\n");
  return (
    <figure>
      <pre
        tabIndex={0}
        aria-label={block.lang ? `Code, ${block.lang}` : "Code"}
        className="overflow-x-auto rounded border-l border-rule-2 bg-wash px-4 py-4 text-[13px] leading-[22px] text-ink max-sm:whitespace-pre-wrap max-sm:break-words"
      >
        <code>
          {lines.map((line, i) => (
            <span key={i} className={/^\s*(#|\/\/)/.test(line) ? "text-ink-2" : undefined}>
              {line}
              {i < lines.length - 1 ? "\n" : null}
            </span>
          ))}
        </code>
      </pre>
      {block.caption ? (
        <Caption>
          <Inline text={block.caption} />
        </Caption>
      ) : null}
    </figure>
  );
}

function List({ block }: { block: Extract<Block, { kind: "list" }> }) {
  const Tag = block.ordered ? "ol" : "ul";
  return (
    <Tag role="list" className="space-y-2">
      {block.items.map((item, i) => (
        <li key={item} className="relative pl-7 [text-wrap:pretty]">
          {block.ordered ? (
            <span aria-hidden="true" className="num absolute left-0 top-0 text-[13px] text-ink-3">
              {i + 1}
            </span>
          ) : (
            <span aria-hidden="true" className="absolute left-0 top-[14px] h-px w-3 bg-rule-2" />
          )}
          <Inline text={item} />
        </li>
      ))}
    </Tag>
  );
}

export function Body({ blocks }: { blocks: Block[] }) {
  let section = 0;
  let note = 0;
  let table = 0;
  let figure = 0;

  return (
    <div className="t-read">
      {blocks.map((block, i) => {
        const space = gap(block, blocks[i - 1]);
        const key = `${block.kind}-${i}`;

        switch (block.kind) {
          case "heading": {
            if (block.level === 3) {
              return (
                <Line key={key} className={space}>
                  <h3 id={block.id} className="t-row scroll-mt-6">
                    {block.text}
                  </h3>
                </Line>
              );
            }
            section += 1;
            return (
              <Line key={key} className={space}>
                <h2 id={block.id} className="t-title relative scroll-mt-6">
                  <span
                    aria-hidden="true"
                    className="num mr-3 font-sans text-[13px] tracking-normal text-ink-3 md:absolute md:-left-9 md:top-0 md:mr-0 md:leading-8"
                  >
                    {section}
                  </span>
                  {block.text}
                </h2>
              </Line>
            );
          }
          case "paragraph": {
            const n = block.note ? (note += 1) : undefined;
            return (
              <Line
                key={key}
                className={space}
                note={n && block.note ? <Sidenote n={n} text={block.note} /> : undefined}
              >
                <p className="[text-wrap:pretty]">
                  <Inline text={block.text} note={n} />
                </p>
              </Line>
            );
          }
          case "list":
            return (
              <Line key={key} className={space}>
                <List block={block} />
              </Line>
            );
          case "table":
            table += 1;
            return (
              <div key={key} className={space}>
                <Table block={block} n={table} />
              </div>
            );
          case "figure":
            figure += 1;
            return (
              <figure key={key} id={block.id} className={cx("scroll-mt-6", space)}>
                <FigureBody figure={block.figure} />
                <Caption label={`Figure ${figure}`}>
                  <Inline text={block.caption} />
                </Caption>
              </figure>
            );
          case "code":
            return (
              <Line key={key} className={space}>
                <Code block={block} />
              </Line>
            );
          case "quote":
            return (
              <Line key={key} className={space}>
                <blockquote className="border-l border-ink pl-5 font-serif text-[20px] font-medium leading-[30px] tracking-[-0.005em]">
                  <p className="[text-wrap:pretty]">
                    <Inline text={block.text} />
                  </p>
                  {block.by ? <footer className="t-small mt-2 font-sans tracking-normal">{block.by}</footer> : null}
                </blockquote>
              </Line>
            );
          case "note":
            return (
              <Line key={key} className={space}>
                <div role="note" className="border-l border-accent pl-5">
                  <p className="t-label">{block.label ?? "Note"}</p>
                  <p className="mt-1 text-[15px] leading-6 text-ink-2 [text-wrap:pretty]">
                    <Inline text={block.text} />
                  </p>
                </div>
              </Line>
            );
        }
      })}
    </div>
  );
}

/** Level 2 headings, for the contents list. */
export const contentsOf = (blocks: Block[]) =>
  blocks.flatMap((b) => (b.kind === "heading" && b.level !== 3 ? [{ id: b.id, text: b.text }] : []));
