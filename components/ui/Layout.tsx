import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { A } from "./Link";
import { cx } from "./cx";

/** Page-width container with the side padding. */
export function Wrap({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div className={cx("wrap", className)} {...rest} />;
}

/**
 * The 12-column grid. Place children with the column classes:
 *   col-margin  cols 1–3   (labels, facts, legends)
 *   col-body    cols 4–12  (content)
 *   col-text    cols 4–8   (reading text; 4–12 below 1040px)
 *   col-aside   cols 9–12  (notes; under the text below 1040px)
 * All four are full width below 760px.
 */
export function Grid({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div className={cx("grid12", className)} {...rest} />;
}

export type Crumb = { label: string; href?: string };

/**
 * The thin line under the masthead. Left: where you are (a place on Home,
 * breadcrumbs elsewhere). Right: one short fact about the page.
 */
export function Dateline({ crumbs, left, right }: { crumbs?: Crumb[]; left?: ReactNode; right?: ReactNode }) {
  return (
    <Wrap>
      <div className="dateline">
        {crumbs ? (
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap">
              {crumbs.map((c, i) => (
                <li key={i}>
                  {i > 0 ? (
                    <span className="sep" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                  {c.href ? (
                    <A href={c.href}>{c.label}</A>
                  ) : (
                    <span aria-current="page">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <div>{left}</div>
        )}
        {right ? <div className="dateline-right text-right">{right}</div> : null}
      </div>
    </Wrap>
  );
}

/**
 * Header for inner pages: italic kicker, serif title, optional standfirst.
 * `margin` fills cols 1–3 beside the title (facts, a date, a type).
 */
export function PageHeader({
  kicker,
  title,
  standfirst,
  margin,
  children,
}: {
  kicker?: ReactNode;
  title: ReactNode;
  standfirst?: ReactNode;
  margin?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Wrap>
      <header className="page-head grid12 gap-y-6">
        <div className="col-margin max-md:hidden">{margin}</div>
        <div className="col-body">
          {kicker ? <p className="kicker mb-3 md:mb-4">{kicker}</p> : null}
          <h1 className="page-title max-w-[18em]">{title}</h1>
          {standfirst ? <div className="standfirst mt-5 max-w-measure text-ink-2 md:mt-6">{standfirst}</div> : null}
          {children}
        </div>
        {margin ? <div className="col-margin md:hidden">{margin}</div> : null}
      </header>
    </Wrap>
  );
}
