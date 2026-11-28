import type { ReactNode } from "react";
import { OnThisPage, TocMobile, type TocItem } from "./OnThisPage";

interface PageProps {
  children: ReactNode;
  /** Sections for "On this page". Ids must match the headings. */
  toc?: TocItem[];
  /** Label/value pairs under the table of contents. */
  facts?: { title: string; items: { label: string; value: ReactNode }[] };
  /** Anything else for the right rail. */
  rail?: ReactNode;
}

/**
 * The page template: a 680px content column and a 192px right rail. Every
 * page uses it. The rail hides under 1181px; pass `toc` to <PageHeader> as
 * well when a page is long enough to want the collapsible list on phones.
 */
export function Page({ children, toc, facts, rail }: PageProps) {
  const hasRail = (toc && toc.length > 0) || facts || rail;
  return (
    <div className="page">
      <div className="page-body">{children}</div>
      {hasRail && (
        <aside className="rail" aria-label="Page details">
          <div className="rail-inner">
            {toc && toc.length > 0 && <OnThisPage items={toc} />}
            {facts && (
              <>
                <h2>{facts.title}</h2>
                <dl className="facts">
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
          </div>
        </aside>
      )}
    </div>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  /** Small line above the title. */
  eyebrow?: ReactNode;
  lede?: ReactNode;
  /** Renders the collapsible "On this page" under the header on narrow screens. */
  toc?: TocItem[];
  children?: ReactNode;
}

/** Title block for every page except Home. */
export function PageHeader({ title, eyebrow, lede, toc, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="h1 h1-doc">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
      {toc && toc.length > 0 && <TocMobile items={toc} />}
    </header>
  );
}
