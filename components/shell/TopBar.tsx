"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Ident } from "./Sidebar";

interface Props {
  titles: Record<string, string>;
  name: string;
  place: string;
  links: { label: string; href: string; external?: boolean }[];
  /** The sidebar, rendered again inside the mobile drawer. */
  drawer: ReactNode;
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
  return out;
}

/** Sticky bar: breadcrumb and profile links on desktop; name, search and menu on phones. */
export function TopBar({ titles, name, place, links, drawer }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);
  const crumbs = crumbsFor(pathname, titles);

  // Navigating closes the drawer.
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [pathname]);

  const close = () => dialog.current?.close();

  return (
    <header className="bar">
      <Ident name={name} place={place} />
      <nav className="crumbs" aria-label="Breadcrumb">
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
      <nav className="bar-links" aria-label="Profiles">
        {links.map((l) => (
          <a key={l.href} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {l.label}
            {l.external && <span aria-hidden="true">↗</span>}
          </a>
        ))}
      </nav>
      <div className="mob">
        <button type="button" className="icon-btn" aria-label="Search everything" onClick={() => palette.open()}>
          <SearchIcon size={17} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <MenuIcon />
        </button>
      </div>

      <dialog
        ref={dialog}
        className="drawer"
        aria-label="Menu"
        onClick={(e) => {
          // A click on the backdrop lands on the dialog itself; a click on any link closes too.
          const t = e.target as HTMLElement;
          if (t === dialog.current || t.closest("a, .search")) close();
        }}
      >
        <div className="side-inner">
          <div className="drawer-head">
            <Ident name={name} place={place} />
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={close}>
              <CloseIcon />
            </button>
          </div>
          {drawer}
        </div>
      </dialog>
    </header>
  );
}
