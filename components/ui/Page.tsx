import type { ReactNode } from "react";
import { Exhibit, ExBody, Fields } from "./Exhibit";
import { TocMobile, type TocItem } from "./OnThisPage";
import { Split } from "./Split";

interface PageProps {
  children: ReactNode;
  /** Kept for older pages. Sections now come from lib/sections and show in the sidebar. */
  toc?: TocItem[];
  /** Label/value pairs, shown as one exhibit in the pane. */
  facts?: { title: string; items: { label: string; value: ReactNode }[] };
  /** Anything else for the pane. */
  rail?: ReactNode;
}

/**
 * A whole page as ONE row: everything on paper, a short card of facts in
 * the pane. It keeps pages written for the old column-and-rail template
 * working. New pages should be a stack of <Split> rows instead, so each
 * section brings its own exhibit.
 */
export function Page({ children, facts, rail }: PageProps) {
  const pane =
    facts || rail ? (
      <>
        {facts && (
          <Exhibit title={facts.title}>
            <ExBody>
              <Fields kind="prose" items={facts.items.map((f) => ({ name: f.label, value: f.value }))} />
            </ExBody>
          </Exhibit>
        )}
        {rail}
      </>
    ) : undefined;
  return (
    <Split as="div" pane={pane}>
      <div className="page-body">{children}</div>
    </Split>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  /** Small line above the title. */
  eyebrow?: ReactNode;
  lede?: ReactNode;
  /** Renders the collapsible "On this page" under the header where the sidebar is a drawer. */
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
