"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavGroup } from "@/lib/nav";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Ident, NavLink, cleanPath } from "./Sidebar";
import { ThemeSwitch } from "./ThemeSwitch";

interface Props {
  titles: Record<string, string>;
  name: string;
  place: string;
  links: { label: string; href: string; external?: boolean }[];
  resume: string;
  mailto: string;
  nav: NavGroup[];
}

/** "/projects/semantic-cache/" → "/", "projects/", "semantic-cache/". The page's own address. */
function segments(pathname: string) {
  const out = [{ href: "/", text: "/" }];
  let href = "/";
  for (const part of pathname.split("/").filter(Boolean)) {
    href += `${part}/`;
    out.push({ href, text: `${part}/` });
  }
  return out;
}

/**
 * Sticky bar across both surfaces. On paper: this page's address, written
 * the way a reference writes an endpoint. On the pane: GitHub, LinkedIn,
 * Email and my resume, on every page. Under 1181px it also opens the
 * drawer; under 941px it is the whole header.
 */
export function TopBar({ titles, name, place, links, resume, mailto, nav }: Props) {
  const pathname = cleanPath(usePathname() || "/");
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  // The exported 404.html is served for every unknown address, so it cannot print one: an address with no
  // page shows as "/" until the bar has mounted, then as the address that was asked for. Without this the
  // export says "/_not-found/" and React reports a hydration mismatch on every 404.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const unknown = !(pathname in titles) && !mounted;
  const segs = segments(unknown ? "/" : pathname);
  const title = titles[pathname];

  // Navigating closes the drawer.
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [pathname]);

  const open = () => {
    dialog.current?.showModal();
    closeBtn.current?.focus();
  };
  // Closing a modal dialog puts focus back on the button that opened it.
  const close = () => dialog.current?.close();

  // Top-level destinations only; contact and resume are the two buttons above them.
  const drawerNav = nav
    .flatMap((g) => g.items)
    .filter((i) => i.href.startsWith("/") && !i.href.includes("#") && !i.ext);

  return (
    <header className="bar">
      <div className="bar-paper">
        <button
          type="button"
          className="icon-btn bar-menu"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={open}
        >
          <MenuIcon />
        </button>
        <Ident name={name} place={place} />
        <nav className="crumbs" aria-label="Breadcrumb">
          <span className="method" aria-hidden="true">
            GET
          </span>
          <span className="path">
            {segs.map((s, i) =>
              i === segs.length - 1 ? (
                <span key={s.href} aria-current="page">
                  {s.text}
                </span>
              ) : (
                <Link key={s.href} href={s.href}>
                  {s.text}
                </Link>
              ),
            )}
          </span>
          {title && <span className="title">{title}</span>}
        </nav>
        <div className="mob">
          <a className="btn btn-sm" href={resume}>
            Resume
          </a>
          <button
            type="button"
            className="icon-btn"
            aria-label="Search everything"
            onClick={() => palette.open()}
            onPointerEnter={palette.preload}
          >
            <SearchIcon size={18} />
          </button>
          <button type="button" className="icon-btn" aria-label="Open menu" aria-haspopup="dialog" onClick={open}>
            <MenuIcon />
          </button>
        </div>
      </div>

      <div className="bar-pane pane">
        <nav className="bar-links" aria-label="Profiles and resume">
          {links.map((l) => (
            <a key={l.href} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {l.label}
              {l.external && (
                <span className="ext" aria-hidden="true">
                  ↗
                </span>
              )}
            </a>
          ))}
          <a className="btn btn-primary btn-sm" href={resume}>
            Resume (PDF)
          </a>
        </nav>
      </div>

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
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={close} ref={closeBtn}>
              <CloseIcon />
            </button>
          </div>

          <div className="drawer-cta">
            <a className="btn btn-primary" href={resume}>
              Resume (PDF)
            </a>
            <a className="btn" href={mailto}>
              Email me
            </a>
          </div>

          <button
            type="button"
            className="search"
            onClick={() => {
              // Close first, so focus ends up in the search field and not back on the menu button.
              close();
              palette.open();
            }}
          >
            <SearchIcon />
            <span>Search everything</span>
          </button>

          <nav className="drawer-nav" aria-label="Site">
            <ul>
              {drawerNav.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} pathname={pathname} />
                  {item.children && item.children.length > 0 && (
                    <ul className="sub">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <NavLink item={child} pathname={pathname} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="drawer-foot">
            <p className="drawer-links">
              {links
                .filter((l) => l.external)
                .map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
            </p>
            <ThemeSwitch />
          </div>
        </div>
      </dialog>
    </header>
  );
}
