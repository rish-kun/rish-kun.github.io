import type { ReactNode } from "react";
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
  /**
   * A layer behind the top of the page (Home's light field). It is absolutely
   * positioned across the whole page area, so it never moves layout.
   */
  backdrop?: ReactNode;
}

/**
 * The page template: a 680px content column and a 192px right rail. Every
 * page uses it. The rail hides under 1181px; pass `toc` to <PageHeader> as
 * well when a page is long enough to want the collapsible list on phones.
 */
export function Page({ children, toc, facts, rail, backdrop }: PageProps) {
  const hasRail = (toc && toc.length > 0) || facts || rail;
  return (
    <div className={backdrop ? "page page-lit" : "page"}>
      {backdrop}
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
  /**
   * The page's glyph, on a tile beside the eyebrow. A plain page passes only
   * `icon` (neutral tile). A project or research page also passes its `hue`
   * from lib/kit/looks.ts, so the tile matches its card and its sidebar row.
   */
  icon?: KitIconName;
  hue?: Hue;
  /** For an eyebrow that doesn't fit one line at 360px: on phones its parts stack beside the tile. */
  stackEyebrow?: boolean;
  lede?: ReactNode;
  /** Renders the collapsible "On this page" under the header on narrow screens. */
  toc?: TocItem[];
  children?: ReactNode;
}

/**
 * A hyphenated compound in a title ("eligibility-aware") stays on one line:
 * balanced wrapping would otherwise happily break after the hyphen. The
 * string itself is untouched; the word just sits in a no-wrap span.
 */
function keepCompounds(title: ReactNode): ReactNode {
  if (typeof title !== "string" || !title.includes("-")) return title;
  return title.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nb">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Title block for every page except Home. */
export function PageHeader({ title, eyebrow, icon, hue, stackEyebrow, lede, toc, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      {icon ? (
        <div className="page-kicker">
          <PageIcon icon={icon} hue={hue} size="lg" />
          {eyebrow && <p className={stackEyebrow ? "eyebrow eyebrow-stack" : "eyebrow"}>{eyebrow}</p>}
        </div>
      ) : (
        eyebrow && <p className="eyebrow">{eyebrow}</p>
      )}
      <h1 className="h1 h1-doc">{keepCompounds(title)}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
      {toc && toc.length > 0 && <TocMobile items={toc} />}
    </header>
  );
}
