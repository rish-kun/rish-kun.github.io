"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import type { Tree as TreeData } from "@/lib/nav";
import type { RouteMeta } from "@/lib/pages";
import { Icon } from "@/components/ui/Icon";
import { PageIcon } from "@/components/ui/PageIcon";
import { usePalette } from "@/components/palette/PaletteProvider";
import { FindButton } from "./FindButton";
import { Ident } from "./Sidebar";
import { ThemeSwitch } from "./ThemeSwitch";
import { Tree } from "./Tree";

interface BarLink {
  label: string;
  href: string;
  external?: boolean;
}

interface Props {
  routes: Record<string, RouteMeta>;
  /** Ordered siblings per database, for "2 / 8" and the arrows beside it. */
  sequences: string[][];
  name: string;
  place: string;
  links: BarLink[];
  /** The two things a recruiter wants from the menu first: the resume and an email. */
  priority: BarLink[];
  tree: TreeData;
  /** Server-rendered foot of the drawer (the commit strip). */
  drawerFoot?: ReactNode;
}

function crumbsFor(pathname: string, routes: Record<string, RouteMeta>) {
  const here = routes[pathname];
  // Unknown address (the 404): a plain label, never a link to the export's /_not-found/ route.
  if (!here) return [{ href: pathname, title: pathname === "/" ? "Home" : "Page not found", meta: undefined, plain: pathname !== "/" }];
  const out = [{ href: pathname, title: here.title, meta: here as RouteMeta | undefined }];
  if (here.parent && routes[here.parent]) {
    out.unshift({ href: here.parent, title: routes[here.parent].title, meta: routes[here.parent] });
  }
  return out;
}

const anchorProps = (l: BarLink) => (l.external ? { target: "_blank", rel: "noopener noreferrer" } : {});

/**
 * The sheet's sticky bar: breadcrumbs with page icons, the row position
 * inside a database, then the resume and profile links and search. On
 * phones it holds the menu, the current page and search, and owns the
 * drawer.
 */
export function TopBar({ routes, sequences, name, place, links, priority, tree, drawerFoot }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const crumbs = crumbsFor(pathname, routes);

  const seq = sequences.find((s) => s.includes(pathname));
  const at = seq ? seq.indexOf(pathname) : -1;
  const prev = seq && at > 0 ? seq[at - 1] : undefined;
  const next = seq && at < seq.length - 1 ? seq[at + 1] : undefined;

  // Navigating closes the drawer.
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [pathname]);

  const close = () => dialog.current?.close();
  const openDrawer = () => {
    dialog.current?.showModal();
    // Focus starts on Close, not on the first link; closing hands it back to the menu button.
    closeBtn.current?.focus();
  };

  return (
    <header className="bar">
      <button type="button" className="ib only-m" aria-label="Open menu" aria-haspopup="dialog" onClick={openDrawer}>
        <Icon name="menu" size={18} />
      </button>

      <nav className="crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={c.href} className="crumb">
              {i > 0 && (
                <i className="sep" aria-hidden="true">
                  /
                </i>
              )}
              {"plain" in c && c.plain ? (
                <span aria-current="page">{c.title}</span>
              ) : (
                <Link href={c.href} aria-current={last ? "page" : undefined}>
                  {c.meta && <PageIcon icon={c.meta.icon} hue={c.meta.hue} size="sm" />}
                  <span>{c.title}</span>
                </Link>
              )}
            </span>
          );
        })}
      </nav>

      {seq && (
        <nav className="rownav" aria-label={`${routes[routes[pathname]?.parent ?? ""]?.title ?? "Pages"} in order`}>
          {prev ? (
            <Link href={prev} className="ib" aria-label={`Previous: ${routes[prev]?.title}`}>
              <Icon name="chev" size={13} className="flip" />
            </Link>
          ) : (
            <span className="ib" aria-hidden="true" data-off="">
              <Icon name="chev" size={13} className="flip" />
            </span>
          )}
          <span className="num" aria-label={`Page ${at + 1} of ${seq.length}`}>
            {at + 1} / {seq.length}
          </span>
          {next ? (
            <Link href={next} className="ib" aria-label={`Next: ${routes[next]?.title}`}>
              <Icon name="chev" size={13} />
            </Link>
          ) : (
            <span className="ib" aria-hidden="true" data-off="">
              <Icon name="chev" size={13} />
            </span>
          )}
        </nav>
      )}

      <nav className="bar-links" aria-label="Resume and profiles">
        {links.map((l) => (
          <a key={l.href} className="tl" href={l.href} {...anchorProps(l)}>
            {l.label}
            {l.external && <Icon name="ext" size={12} />}
          </a>
        ))}
      </nav>

      <button
        type="button"
        className="ib"
        aria-label="Search everything"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => palette.open()}
        onPointerEnter={palette.warm}
        onFocus={palette.warm}
      >
        <Icon name="search" size={17} />
      </button>

      <dialog
        ref={dialog}
        className="drawer"
        aria-label="Menu"
        onClick={(e) => {
          // A click on the backdrop lands on the dialog itself. Any link closes too, same-page anchors included.
          const t = e.target as HTMLElement;
          if (t === dialog.current || t.closest("a")) close();
        }}
      >
        <div className="drawer-in">
          <div className="drawer-head">
            <Ident name={name} place={place} />
            <button ref={closeBtn} type="button" className="ib" aria-label="Close menu" onClick={close}>
              <Icon name="close" size={18} />
            </button>
          </div>

          <div className="drawer-pri">
            {priority.map((l, i) => (
              <a key={l.href} className={i === 0 ? "btn btn-primary" : "btn"} href={l.href} {...anchorProps(l)}>
                {l.label}
              </a>
            ))}
          </div>

          {/* The palette is a modal dialog too: close this one first so focus lands in its field. */}
          <FindButton onOpen={close} />
          <Tree tree={tree} variant="drawer" />

          <div className="side-foot">
            <nav className="drawer-ext" aria-label="Profiles">
              {links
                .filter((l) => l.external)
                .map((l) => (
                  <a key={l.href} className="tl" href={l.href} {...anchorProps(l)}>
                    {l.label}
                    <Icon name="ext" size={12} />
                  </a>
                ))}
            </nav>
            {drawerFoot}
            <ThemeSwitch />
          </div>
        </div>
      </dialog>
    </header>
  );
}
