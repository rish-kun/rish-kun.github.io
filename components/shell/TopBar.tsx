"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Ident } from "./Sidebar";
import { useSections } from "./useSections";

interface Props {
  /** Path → number and title. */
  pages: Record<string, { no: string; title: string }>;
  name: string;
  place: string;
  resume: string;
  links: { label: string; href: string; external?: boolean }[];
  /** The contents, rendered again inside the mobile drawer. */
  drawer: ReactNode;
}

/**
 * The running head. On a wide screen it carries the page's address, the
 * section being read, and my résumé and profiles. On a phone it carries
 * the Contents button, my name, the résumé and search.
 */
export function TopBar({ pages, name, place, resume, links, drawer }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const live = useSections();

  const page = pages[pathname];
  const parentPath = pathname.split("/").filter(Boolean).length > 1 ? `/${pathname.split("/").filter(Boolean)[0]}/` : null;
  const parent = parentPath ? pages[parentPath] : undefined;
  const at = live.sections.findIndex((s) => s.id === live.active);
  const section = at >= 0 && page ? { no: `${page.no}.${at + 1}`, title: live.sections[at].title } : null;

  // Navigating closes the drawer.
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [pathname]);

  const close = () => dialog.current?.close();
  // Focus starts on Close; the browser returns it to the Contents button when the drawer shuts.
  const openDrawer = () => {
    dialog.current?.showModal();
    closeBtn.current?.focus();
  };

  return (
    <header className="bar">
      <button
        type="button"
        className="bar-menu"
        aria-haspopup="dialog"
        aria-label="Open the contents"
        onClick={openDrawer}
      >
        <MenuIcon />
        <span aria-hidden="true">Contents</span>
      </button>
      <Link href="/" className="bar-name">
        {name}
      </Link>

      <nav className="crumbs" aria-label="You are here">
        {parent && (
          <>
            <Link href={parentPath!}>
              <span className="run-n">{parent.no}</span>
              {parent.title}
            </Link>
            <i aria-hidden="true">/</i>
          </>
        )}
        <span className="here" aria-current="page">
          {page && <span className="run-n">{page.no}</span>}
          {page?.title ?? "Not in the handbook"}
        </span>
        {section && (
          <span className="run-sec" aria-hidden="true">
            <span className="run-n">{section.no}</span>
            {section.title}
          </span>
        )}
      </nav>

      <nav className="bar-links" aria-label="Résumé and profiles">
        <a href={resume} className="bar-resume">
          Résumé
        </a>
        {links.map((l) => (
          <a key={l.href} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {l.label}
            {l.external && <span aria-hidden="true">↗</span>}
          </a>
        ))}
      </nav>

      <button type="button" className="icon-btn bar-search" aria-label="Search the handbook" onClick={() => palette.open()}>
        <SearchIcon size={18} />
      </button>

      <dialog
        ref={dialog}
        className="drawer"
        aria-label="Contents"
        onClick={(e) => {
          // A click on the backdrop lands on the dialog itself; any link or the search button closes too.
          const t = e.target as HTMLElement;
          if (t === dialog.current || t.closest("a, .search")) close();
        }}
      >
        <div className="side-inner">
          <div className="drawer-head">
            <Ident name={name} place={place} />
            <button type="button" className="icon-btn" aria-label="Close the contents" ref={closeBtn} onClick={close}>
              <CloseIcon />
            </button>
          </div>
          {drawer}
        </div>
      </dialog>
    </header>
  );
}
