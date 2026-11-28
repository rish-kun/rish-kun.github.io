import type { ReactNode } from "react";
import { MoreLink } from "./Link";
import { cx } from "./cx";

/**
 * A ruled section: a strong top rule, the label in the margin (cols 1–3) with
 * an optional note and "more" link, and the content in cols 4–12.
 *
 *   <Section number="02" title="Research" note="…" more={{ label: "Research index", href: "/research/" }}>
 */
export function Section({
  id,
  number,
  title,
  note,
  more,
  margin,
  children,
  className,
}: {
  id?: string;
  /** "01", "02" … printed in the accent colour. Optional. */
  number?: string;
  title: string;
  note?: ReactNode;
  more?: { label: string; href: string };
  /** Extra margin content under the note (a legend, facts). Hidden on phones. */
  margin?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={cx("wrap", className)}>
      <div className="sec grid12">
        <div className="sec-head col-margin">
          <div>
            <h2 id={headingId}>
              {number ? (
                <span className="mono" aria-hidden="true">
                  {number}
                </span>
              ) : null}
              {title}
            </h2>
            {note ? <p className="sec-note">{note}</p> : null}
          </div>
          {more ? <MoreLink href={more.href}>{more.label}</MoreLink> : null}
          {margin ? <div className="mt-6 max-md:hidden">{margin}</div> : null}
        </div>
        <div className="col-body">{children}</div>
      </div>
    </section>
  );
}

/**
 * Front-page section: a small numbered label, then a large serif headline on
 * the left with one or two lines of supporting copy (and an optional "more"
 * link) on the right. Content runs the full 12 columns underneath.
 *
 *   <OpenerSection number="01" label="Selected work" title="Systems I’ve built…" note="…" more={…}>
 */
export function OpenerSection({
  id,
  number,
  label,
  title,
  note,
  more,
  children,
  className,
}: {
  id?: string;
  number?: string;
  /** The short section name, printed small. */
  label: string;
  /** The large headline. This is the section's <h2>. */
  title: ReactNode;
  note?: ReactNode;
  more?: { label: string; href: string };
  children: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={cx("wrap", className)}>
      <div className="opener">
        <p className="opener-eyebrow">
          {number ? (
            <span className="mono" aria-hidden="true">
              {number}
            </span>
          ) : null}
          {label}
        </p>
        <div className="opener-head grid12">
          <h2 id={headingId} className="opener-title">
            {title}
          </h2>
          {note || more ? (
            <div className="opener-side">
              {note ? <p>{note}</p> : null}
              {more ? <MoreLink href={more.href}>{more.label}</MoreLink> : null}
            </div>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
