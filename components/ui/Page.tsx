import type { ReactNode } from "react";
import { TocMobile, type TocItem } from "./OnThisPage";

interface PageProps {
  children: ReactNode;
  /**
   * The page's sections. The contents sidebar lists them from the page
   * itself, so this is only needed for <PageHeader toc>; it is accepted
   * here so a page can keep one list.
   */
  toc?: TocItem[];
  /** Label/value pairs printed at the top of the margin column on a wide screen. */
  facts?: { title: string; items: { label: string; value: ReactNode }[] };
  /** Anything else for the top of the margin. */
  rail?: ReactNode;
}

/**
 * The page template: a text column with a margin column beside it. Every
 * page uses it. Section numbers come from the page's address, which the
 * shell sets for the route, so headings are numbered without any prop.
 *
 * Notes for the margin are placed with <Spread> and <MarginNote>; receipts
 * and terms (<Fact>, <Term>) put themselves there.
 */
export function Page({ children, facts, rail }: PageProps) {
  return (
    <div className="page">
      <div className="page-body">
        {(facts || rail) && (
          <aside className="mn mn-spec mn-top" aria-label={facts?.title ?? "Page details"}>
            {facts && (
              <>
                <b className="mn-k">{facts.title}</b>
                <dl>
                  {facts.items.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {rail}
          </aside>
        )}
        {children}
      </div>
    </div>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  /** Small line above the title, after the page's number. */
  eyebrow?: ReactNode;
  lede?: ReactNode;
  /** Renders the collapsible section list under the header on phones. */
  toc?: TocItem[];
  /** A chapter title page: the chapter numeral is set large above the title. */
  opener?: boolean;
  children?: ReactNode;
}

/** Title block for every page except Home. */
export function PageHeader({ title, eyebrow, lede, toc, opener, children }: PageHeaderProps) {
  return (
    <header className={opener ? "page-head opener" : "page-head"}>
      <p className="eyebrow kicker">{eyebrow}</p>
      <h1 className="h1 h1-doc">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
      {toc && toc.length > 0 && <TocMobile items={toc} />}
    </header>
  );
}
