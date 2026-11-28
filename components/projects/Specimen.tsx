import { Fragment, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type SpecimenRow = {
  key: string;
  content: ReactNode;
  /** A margin note tied to this row by a hairline. */
  note?: string;
  /** Quiet fill, for a header or footer row. */
  wash?: boolean;
};

/** Marks numbers that are made up for the picture. */
export function SampleTag({ children = "Sample data", className }: { children?: string; className?: string }) {
  return (
    <span
      className={cx(
        "inline-block whitespace-nowrap rounded border border-rule-2 px-1.5 text-[11.5px] leading-[18px] text-ink-2",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * A recreated piece of a project's interface, annotated the way the rest of
 * the site is laid out: notes hang in the margin columns and a hairline ties
 * each one to the row it describes. The card is a picture, so it is hidden
 * from assistive tech and described by `summary` and the notes, which small
 * screens show as a list under the card.
 */
export function Specimen({
  id,
  label,
  rows,
  summary,
  caption,
}: {
  id: string;
  label: string;
  rows: SpecimenRow[];
  /** One sentence describing the picture for screen readers. */
  summary: string;
  /** Visible caption. Say what is real and what is sample data. */
  caption: ReactNode;
}) {
  const notes = rows.map((r) => r.note).filter((n): n is string => Boolean(n));
  return (
    <section id={id} aria-labelledby={`${id}-label`} className="border-t border-rule pb-12 pt-8 md:pb-18 md:pt-12">
      <figure>
        <p className="sr-only">{summary}</p>
        <div className="grid-12">
          {rows.map((row, i) => (
            <Fragment key={row.key}>
              {i === 0 ? (
                <h2 id={`${id}-label`} className="t-label mb-6 md:col-span-3 md:mb-0">
                  {label}
                </h2>
              ) : (
                <div aria-hidden="true" className="hidden items-center md:col-span-3 md:-mr-6 md:flex">
                  {row.note ? (
                    <>
                      <p className="max-w-[168px] shrink-0 pr-3 text-[13px] leading-[18px] text-ink-2 [text-wrap:balance]">
                        {row.note}
                      </p>
                      <span className="relative h-px min-w-6 flex-1 bg-rule-2">
                        <span className="absolute -right-[3px] -top-[2px] h-[5px] w-[5px] rounded-full bg-accent" />
                      </span>
                    </>
                  ) : null}
                </div>
              )}
              <div
                aria-hidden="true"
                className={cx(
                  "min-w-0 max-w-[600px] border-x border-rule-2 px-4 py-3 text-ink sm:px-5 md:col-span-9",
                  row.wash && "bg-wash",
                  i === 0 ? "rounded-t border-t" : "border-t border-t-rule",
                  i === rows.length - 1 && "rounded-b border-b",
                )}
              >
                {row.content}
              </div>
            </Fragment>
          ))}
          <div className="md:col-span-9 md:col-start-4">
            {notes.length ? (
              <ul role="list" className="mt-4 max-w-[600px] space-y-1.5 md:sr-only">
                {notes.map((n) => (
                  <li key={n} className="relative pl-5 text-[13px] leading-5 text-ink-2">
                    <span aria-hidden="true" className="absolute left-0 top-[8px] h-[5px] w-[5px] rounded-full bg-accent" />
                    {n}
                  </li>
                ))}
              </ul>
            ) : null}
            <figcaption className="t-small mt-4 max-w-[600px] [text-wrap:pretty]">{caption}</figcaption>
          </div>
        </div>
      </figure>
    </section>
  );
}

/* Small shared pieces for the cards. */

/** Card header: a name in mono, a title and something on the right. */
export function CardHead({ name, title, right }: { name: string; title: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <code className="text-[12.5px] leading-5 text-ink">{name}</code>
      <span className="text-[13px] leading-5 text-ink-2">{title}</span>
      {right ? <span className="ml-auto flex items-center gap-2">{right}</span> : null}
    </div>
  );
}

/** A thin horizontal meter. `value` is 0–1. */
export function Meter({
  value,
  tone = "ink",
  className,
}: {
  value: number;
  tone?: "ink" | "accent" | "quiet";
  className?: string;
}) {
  return (
    <span className={cx("block h-[5px] overflow-hidden rounded-[1px] bg-rule", className)}>
      <span
        className={cx("block h-full", tone === "accent" ? "bg-accent" : tone === "quiet" ? "bg-rule-2" : "bg-ink-3")}
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </span>
  );
}
