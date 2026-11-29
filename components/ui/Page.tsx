import type { ReactNode } from "react";
import { AtmosphereLayer } from "@/components/kit/Atmosphere";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { hueClass, type Hue } from "@/lib/kit/looks";
import { OnThisPage, TocMobile, type TocItem } from "./OnThisPage";

interface PageProps {
  children: ReactNode;
  /**
   * The page's own hue: the colour of the project, entry or status the page
   * is about (lib/kit/looks.ts). It tints the atmosphere behind the header
   * and becomes the accent for the whole window while the page is open:
   * the sidebar marker, focus rings, the line under the top bar. Default
   * "grey", a neutral light.
   */
  hue?: Hue;
  /** A second hue for the light on the right (Home blends the two flagships). Defaults to `hue`. */
  hue2?: Hue;
  /** Glow strength, 0–1. Default 1; a quiet page (404) can turn it down. */
  glow?: number;
  /** No right rail and a wider column, for a page that leads with cards (Home). */
  wide?: boolean;
  /** Sections for "On this page". Ids must match the headings. */
  toc?: TocItem[];
  /** Label/value pairs under the table of contents. */
  facts?: { title: string; items: { label: string; value: ReactNode }[] };
  /** Anything else for the right rail. */
  rail?: ReactNode;
}

/**
 * The page template: the atmosphere, a 680px content column and a 192px
 * right rail. Every page uses it. The rail hides under 1181px; pass `toc`
 * to <PageHeader> as well when a page is long enough to want the
 * collapsible list on phones.
 *
 * The hue class on the wrapper also sets --k0…--k3, --kb, --kt and --kg for
 * everything inside, so a part of the page can draw in the page's hue
 * without being told which one it is.
 */
export function Page({ children, hue = "grey", hue2, glow, wide, toc, facts, rail }: PageProps) {
  const hasRail = !wide && ((toc && toc.length > 0) || facts || rail);
  return (
    <div className={`page-wrap ${hueClass(hue)}`} data-hue={hue} data-hue2={hue2}>
      <AtmosphereLayer hue={hue} hue2={hue2} strength={glow} />
      <div className="page" data-wide={wide || undefined} data-rail={hasRail ? undefined : "none"}>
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
    </div>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  /** Small line above the title. */
  eyebrow?: ReactNode;
  /** The page's icon, on a tile in the page's hue, before the eyebrow. */
  icon?: KitIconName;
  lede?: ReactNode;
  /** Renders the collapsible "On this page" under the header on narrow screens. */
  toc?: TocItem[];
  children?: ReactNode;
}

/** A page's icon on a tile in the page's hue (the hue comes from <Page>). Decorative. */
export function HeadIcon({ icon }: { icon: KitIconName }) {
  return (
    <span className="kit-ic kit-ic-md head-ic" aria-hidden="true">
      <Icon name={icon} size={14} />
    </span>
  );
}

/** Title block for every page except Home. */
export function PageHeader({ title, eyebrow, icon, lede, toc, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      {(eyebrow || icon) && (
        <p className="eyebrow">
          {icon && <HeadIcon icon={icon} />}
          {eyebrow}
        </p>
      )}
      <h1 className="h1 h1-doc">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
      {toc && toc.length > 0 && <TocMobile items={toc} />}
    </header>
  );
}
