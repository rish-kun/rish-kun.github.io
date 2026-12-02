"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Ident, Sidebar, type SidebarData } from "./Sidebar";

interface Props {
  titles: Record<string, string>;
  /** What the mobile drawer shows. It is rendered the first time the menu opens, not in the page HTML. */
  sidebar: SidebarData;
}

/** The glyph of the section a path is in, shown before the breadcrumb. */
const SECTION_ICON: Record<string, KitIconName> = {
  now: "now",
  projects: "projects",
  research: "research",
  about: "about",
};

/**
 * The trail to a page inside a section (Projects / claude-tracker). Home and the section pages
 * have none: the sidebar's selected row and the page's own title already say where the reader is.
 * Nor does an address with no page behind it; the 404 says so itself.
 */
function crumbsFor(pathname: string, titles: Record<string, string>) {
  const parts = pathname.split("/").filter(Boolean);
  const out: { href: string; title: string }[] = [];
  let href = "/";
  for (const part of parts) {
    href += `${part}/`;
    if (!titles[href]) return [];
    out.push({ href, title: titles[href] });
  }
  return out.length > 1 ? out : [];
}

/**
 * Sticky bar. On a wide window: the trail on a page inside a section, and Email. Home's has
 * nothing in it, so it is not drawn there (its 52px stay, and the page does not move). On
 * phones: name, search and menu.
 */
export function TopBar({ titles, sidebar }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const home = pathname === "/";
  const crumbs = crumbsFor(pathname, titles);
  const sectionIcon = SECTION_ICON[pathname.split("/")[1] ?? ""];

  // The native dialog traps focus and returns it to the Menu button when it closes.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      closeBtn.current?.focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  // Navigating closes the drawer.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
    {/*
      * The bar holds still while a page changes. It is named only for the length of a navigation (its
      * contents update, so React includes it): a permanent view-transition-name would make the bar
      * its own backdrop root and its frost would have nothing behind it to blur.
      */}
    <ViewTransition name="bar" update="bar-hold" default="none">
    <header className="bar" data-bare={home ? "" : undefined}>
      <Ident name={sidebar.name} />
      {crumbs.length > 0 && (
        <nav className="crumbs" aria-label="Breadcrumb">
          {sectionIcon && <Icon name={sectionIcon} size={15} />}
          {crumbs.map((c, i) =>
            i === crumbs.length - 1 ? (
              <span key={c.href} className="here" aria-current="page">
                {c.title}
              </span>
            ) : (
              <span key={c.href} style={{ display: "contents" }}>
                <Link href={c.href}>{c.title}</Link>
                <i aria-hidden="true">/</i>
              </span>
            ),
          )}
        </nav>
      )}
      {/* Home's hero has the email button; everywhere else this is the one contact link in the chrome. */}
      {!home && (
        <a className="bar-mail" href={sidebar.mailto}>
          Email
        </a>
      )}
      <div className="mob">
        <button
          type="button"
          className="icon-btn"
          aria-label="Search"
          onClick={() => palette.open()}
          onPointerDown={palette.warm}
          onFocus={palette.warm}
        >
          <SearchIcon size={17} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => {
            setUsed(true);
            setOpen(true);
          }}
        >
          <MenuIcon />
        </button>
      </div>
    </header>
    </ViewTransition>

      {/* Outside the bar on purpose: the bar is captured on its own during a navigation, and the drawer lives in the top layer. */}
      <dialog
        ref={dialog}
        className="drawer"
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // A click on the backdrop lands on the dialog itself. Any link closes the menu too,
          // including one to a heading on the page that is already open, and so does Search.
          const t = e.target as HTMLElement;
          if (t === dialog.current || t.closest("a, .search")) setOpen(false);
        }}
      >
        <div className="side-inner">
          <div className="drawer-head">
            <Ident name={sidebar.name} />
            <button ref={closeBtn} type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          {used && <Sidebar {...sidebar} drawer />}
        </div>
      </dialog>
    </>
  );
}
