"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Ident, Sidebar, type SidebarData } from "./Sidebar";

interface Props {
  titles: Record<string, string>;
  links: { label: string; href: string; icon?: KitIconName; external?: boolean }[];
  /** What the mobile drawer shows. It is rendered the first time the menu opens, not in the page HTML. */
  sidebar: SidebarData;
}

function crumbsFor(pathname: string, titles: Record<string, string>) {
  if (pathname === "/") return [{ href: "/", title: titles["/"] ?? "Home" }];
  const parts = pathname.split("/").filter(Boolean);
  const out: { href: string; title: string }[] = [];
  let href = "/";
  for (const part of parts) {
    href += `${part}/`;
    out.push({ href, title: titles[href] ?? part });
  }
  // An address with no page behind it. The exported 404 is rendered once for every such address,
  // so the breadcrumb says the same thing there and in the browser instead of echoing the path.
  if (!titles[href]) return [{ href, title: "Page not found" }];
  return out;
}

/** Sticky bar: breadcrumb and profile links on desktop; name, search and menu on phones. */
export function TopBar({ titles, links, sidebar }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const crumbs = crumbsFor(pathname, titles);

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
    <header className="bar">
      <Ident name={sidebar.name} place={sidebar.place} />
      <nav className="crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) =>
          i === crumbs.length - 1 ? (
            <span key={c.href} className="here" aria-current="page">
              {c.title}
            </span>
          ) : (
            <span key={c.href} style={{ display: "contents" }}>
              <Link href={c.href}>{c.title}</Link>
              <Icon name="chev" size={11} className="crumb-sep" />
            </span>
          ),
        )}
      </nav>
      <nav className="bar-links" aria-label="Profiles">
        {links.map((l) => (
          <a key={l.href} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {l.icon && <Icon name={l.icon} size={14} />}
            {l.label}
          </a>
        ))}
      </nav>
      <div className="mob">
        <button
          type="button"
          className="icon-btn"
          aria-label="Search everything"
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
            <Ident name={sidebar.name} place={sidebar.place} />
            <button ref={closeBtn} type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          {used && <Sidebar {...sidebar} drawer />}
        </div>
      </dialog>
    </header>
  );
}
