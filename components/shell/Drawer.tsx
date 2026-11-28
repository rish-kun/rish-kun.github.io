"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";
import type { NavGroup } from "@/lib/nav";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { SmartLink } from "@/components/ui/SmartLink";
import { ThemeSwitch } from "./ThemeSwitch";

export interface DrawerProps {
  dialog: RefObject<HTMLDialogElement | null>;
  nav: NavGroup[];
  name: string;
  resume: string;
  mailto: string;
  /** The two flagship projects, one tap from the menu. */
  pinned: { label: string; href: string }[];
  links: { label: string; href: string }[];
  onSearch: () => void;
}

/**
 * The phone menu. A native <dialog>, so focus is trapped and Esc closes it.
 * Résumé and email come first, every row is a 44px target, and child lists
 * are left out: sections only, plus the two pinned projects.
 */
export function Drawer({ dialog, nav, name, resume, mailto, pinned, links, onSearch }: DrawerProps) {
  const pathname = usePathname() || "/";
  const closeBtn = useRef<HTMLButtonElement>(null);
  const here = pathname.endsWith("/") ? pathname : `${pathname}/`;

  // Navigating closes the menu.
  useEffect(() => {
    if (dialog.current?.open) dialog.current.close();
  }, [pathname, dialog]);

  // Opening puts focus on Close, not on the first link.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const watch = new MutationObserver(() => {
      if (el.open) closeBtn.current?.focus();
    });
    watch.observe(el, { attributes: true, attributeFilter: ["open"] });
    return () => watch.disconnect();
  }, [dialog]);

  const close = () => dialog.current?.close();
  const sections = nav.flatMap((g) => g.items).filter((i) => !i.ext);

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-label="Menu"
      onClick={(e) => {
        // A click on the backdrop lands on the dialog itself. Any link closes it too,
        // including one to a section of the page you are already on.
        const t = e.target as HTMLElement;
        if (t === dialog.current || t.closest("a")) close();
      }}
    >
      <div className="drawer-in">
        <div className="drawer-head">
          <span className="ident">
            <img src="/img/rishit-avatar.jpg" alt="" width={28} height={28} />
            <b>{name}</b>
          </span>
          <button ref={closeBtn} type="button" className="icon-btn" aria-label="Close menu" onClick={close}>
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-cta">
          <a className="btn btn-primary" href={resume}>
            Résumé (PDF)
          </a>
          <a className="btn" href={mailto}>
            Email me
          </a>
        </div>

        <button type="button" className="drawer-search" onClick={onSearch}>
          <SearchIcon size={17} />
          <span>Search projects, research, numbers…</span>
        </button>

        <nav className="drawer-nav" aria-label="Site">
          <ul>
            {sections.map((item) => (
              <li key={item.href}>
                <SmartLink href={item.href} aria-current={item.href === here ? "page" : undefined}>
                  <span>{item.label}</span>
                  {item.count !== undefined && <span className="count">{item.count}</span>}
                </SmartLink>
              </li>
            ))}
          </ul>
          {pinned.length > 0 && (
            <>
              <h2>Pinned projects</h2>
              <ul>
                {pinned.map((p) => (
                  <li key={p.href}>
                    <SmartLink href={p.href} aria-current={p.href === here ? "page" : undefined}>
                      <span>{p.label}</span>
                      <span className="count" aria-hidden="true">
                        →
                      </span>
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <div className="drawer-foot">
          <div className="drawer-links">
            {links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <ThemeSwitch />
        </div>
      </div>
    </dialog>
  );
}
