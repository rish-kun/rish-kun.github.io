import type { ReactNode } from "react";
import { DraftGrid } from "@/components/blueprint/DraftGrid";
import type { KitIconName } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import type { Hue } from "@/lib/kit/looks";
import { OnThisPage, TocMobile, type TocItem } from "./OnThisPage";

interface PageProps {
  children: ReactNode;
  /** Sections for "On this page". Ids must match the headings. */
  toc?: TocItem[];
  /** Label/value pairs under the table of contents. */
  facts?: { title: string; items: { label: string; value: ReactNode }[] };
  /** Anything else for the right rail. */
  rail?: ReactNode;
  /** One full-width column and no rail: Home, and any page that leads with a wide drawing. */
  wide?: boolean;
  /** The drafting grid behind the top of the page: the tall field (Home), the quiet one (default), or none. */
  grid?: "hero" | "page" | false;
}

/**
 * The page template: a 680px content column and a 192px right rail, on the
 * drafting grid. Every page uses it. The rail hides under 1181px; pass
 * `toc` to <PageHeader> as well when a page is long enough to want the
 * collapsible list on phones. `wide` drops the rail for one full column.
 */
/** A page with one or two sections doesn't need a list of them. */
const tocWorthShowing = (toc?: TocItem[]): toc is TocItem[] => !!toc && toc.length >= 3;

export function Page({ children, toc, facts, rail, wide, grid = "page" }: PageProps) {
  const showToc = tocWorthShowing(toc);
  const hasRail = !wide && (showToc || facts || rail);
  return (
    <div className={wide ? "page page-wide" : "page"}>
      {grid && <DraftGrid size={grid} />}
      <div className="page-body">{children}</div>
      {hasRail && (
        <aside className="rail" aria-label="Page details">
          <div className="rail-inner">
            {showToc && <OnThisPage items={toc} />}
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
  /** The page's icon, on its tile before the eyebrow. Pass a hue only when the page has one (a project, a research entry). */
  icon?: KitIconName;
  hue?: Hue;
  lede?: ReactNode;
  /** Renders the collapsible "On this page" under the header on narrow screens. */
  toc?: TocItem[];
  children?: ReactNode;
}

/** Title block for every page except Home. */
export function PageHeader({ title, eyebrow, icon, hue, lede, toc, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      {(eyebrow || icon) && (
        <p className="eyebrow">
          {icon && <PageIcon icon={icon} hue={hue} size="md" />}
          {eyebrow}
        </p>
      )}
      <h1 className="h1 h1-doc">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
      {tocWorthShowing(toc) && <TocMobile items={toc} />}
    </header>
  );
}
