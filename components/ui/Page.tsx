import type { ReactNode } from "react";
import { OnThisPage, TocMobile, type TocItem } from "./OnThisPage";

interface PageProps {
  children: ReactNode;
  /** Sections for "On this page". Ids must match the headings. */
  toc?: TocItem[];
  /** Label/value pairs under the table of contents. */
  facts?: { title: string; items: { label: string; value: ReactNode }[] };
  /** Anything else for the right rail, under the table of contents. */
  rail?: ReactNode;
  /** Something for the top of the rail, above the table of contents (About's portrait). */
  railLead?: ReactNode;
  /** A <Cover>, drawn from the page's own material. */
  cover?: ReactNode;
  /** A <PageIcon size="lg">. It overlaps the cover's lower edge. */
  icon?: ReactNode;
  /** No rail and a wider column, for a database page. */
  wide?: boolean;
}

/**
 * The page template: an optional cover, then a 720px column and a 176px
 * right rail on the sheet. Every page uses it. The rail hides under
 * 1180px; pass `toc` to <PageHeader> as well when a page is long enough
 * to want the collapsible list on smaller screens.
 */
export function Page({ children, toc, facts, rail, railLead, cover, icon, wide }: PageProps) {
  const hasRail = !wide && ((toc && toc.length > 0) || facts || rail || railLead);
  return (
    <div className="pgw" data-cover={cover ? "" : undefined} data-wide={wide ? "" : undefined}>
      {cover}
      <div className="page">
        <div className="page-body">
          {icon && <div className="pg-icon">{icon}</div>}
          {children}
        </div>
        {hasRail && (
          <aside className="rail" aria-label="Page details">
            <div className="rail-inner">
              {railLead}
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

/** Title block for every page except Home: kicker, serif H1, lede, then actions or properties. */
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
