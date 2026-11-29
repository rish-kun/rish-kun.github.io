import { ViewTransition, type ReactNode } from "react";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { Mesh, type MeshHue } from "@/components/motion/Mesh";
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
   * The hues of the atmosphere at the top of the page, one to three. A hue
   * means something: a project's or an entry's own hue (lib/kit/looks.ts),
   * "accent" for a page about me, "green" for what is live. Default: grey.
   */
  mesh?: MeshHue[];
  /** One 920px column and no rail (Home). */
  wide?: boolean;
}

/**
 * The page template: a 680px content column and a 184px right rail, under
 * the page's atmosphere. Every page uses it. The rail hides under 1181px;
 * pass `toc` to <PageHeader> as well when a page is long enough to want the
 * collapsible list on phones.
 *
 * It also owns the page-to-page transition. The two <ViewTransition>s are
 * here, not in the layout, because a layout persists across navigations and
 * so never enters or leaves: the page fades out and the next one rises in,
 * while the atmosphere (one shared name) cross-fades in place. The CSS is in
 * app/globals.css under "View transitions".
 */
export function Page({ children, toc, facts, rail, mesh = ["grey"], wide }: PageProps) {
  const hasRail = !wide && ((toc && toc.length > 0) || facts || rail);
  return (
    <>
      <ViewTransition name="mesh" share="mesh-x" default="none">
        <Mesh hues={mesh} rail={Boolean(hasRail)} />
      </ViewTransition>
      <ViewTransition enter="page-in" exit="page-out" default="none">
        <div className={wide ? "page page-wide" : "page"}>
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
      </ViewTransition>
    </>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  /** Small line above the title. */
  eyebrow?: ReactNode;
  /** A kit glyph before the eyebrow: the page's own icon. */
  icon?: KitIconName;
  lede?: ReactNode;
  /** Renders the collapsible "On this page" under the header on narrow screens. */
  toc?: TocItem[];
  children?: ReactNode;
}

/** Title block for every page except Home. */
export function PageHeader({ title, eyebrow, icon, lede, toc, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      {eyebrow && (
        <p className="eyebrow">
          {icon && <Icon name={icon} size={15} />}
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
