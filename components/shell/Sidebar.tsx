"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import type { NavGroup, NavItem } from "@/lib/nav";
import { SmartLink } from "@/components/ui/SmartLink";
import { SearchIcon } from "@/components/ui/Icons";
import { Icon } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import { ModK } from "@/components/palette/ModK";
import { usePalette } from "@/components/palette/PaletteProvider";
import { ThemeSwitch } from "./ThemeSwitch";

export interface SidebarData {
  nav: NavGroup[];
  name: string;
  mailto: string;
}

interface Props extends SidebarData {
  /** The mobile drawer: no name row (the drawer has its own), an Email row, 44px targets and worded theme buttons. */
  drawer?: boolean;
}

const clean = (p: string) => (p.endsWith("/") ? p : `${p}/`);

/**
 * "page" is this exact page and the only state that gets aria-current.
 * "section" is a parent whose section the reader is in (a project page under
 * Projects), shown differently so the two are never confused.
 */
function stateOf(item: NavItem, pathname: string): "page" | "section" | undefined {
  if (item.href.includes("#") || !item.href.startsWith("/")) return undefined;
  if (item.href === pathname) return "page";
  if (item.children && item.href !== "/" && pathname.startsWith(item.href)) return "section";
  return undefined;
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const state = stateOf(item, pathname);
  return (
    <SmartLink
      href={item.href}
      aria-current={state === "page" ? "page" : undefined}
      data-section={state === "section" ? "" : undefined}
    >
      {state === "page" && <span className="nav-pill" aria-hidden="true" />}
      {item.icon && (item.hue ? <PageIcon icon={item.icon} hue={item.hue} size="sm" /> : <Icon name={item.icon} size={15} />)}
      <span className="nav-l">{item.label}</span>
      {item.ext && (
        <span className="ext" aria-hidden="true">
          {item.ext}
        </span>
      )}
    </SmartLink>
  );
}

/**
 * A destination with pages under it: the link, and a button that shows or
 * hides the list. At rest the list shows for rows marked `open` (Projects,
 * Research) and for the section the reader is in; every navigation puts it
 * back in that state, whatever was opened or closed by hand.
 */
function Section({ item, pathname }: { item: NavItem; pathname: string }) {
  const id = useId();
  const shown = item.open === true || stateOf(item, pathname) !== undefined;
  const [open, setOpen] = useState(shown);
  const [at, setAt] = useState(pathname);
  if (at !== pathname) {
    setAt(pathname);
    setOpen(shown);
  }
  return (
    <li>
      <div className="nav-row">
        <NavLink item={item} pathname={pathname} />
        <button
          type="button"
          className="nav-tog"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? "Hide" : "Show"} pages under ${item.label}`}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <ul className="sub" id={id} hidden={!open}>
        {item.children!.map((child) => (
          <li key={child.href}>
            <NavLink item={child} pathname={pathname} />
          </li>
        ))}
      </ul>
    </li>
  );
}

/** The name, and the way home. One line: what I do is the page's to say. */
export function Ident({ name }: { name: string }) {
  return (
    <Link href="/" className="ident" aria-label={`${name}, home`}>
      <img src="/img/rishit-avatar.jpg" alt="" width={28} height={28} />
      <b>{name}</b>
    </Link>
  );
}

/** Everything inside the sidebar. Rendered in the desktop column and, once opened, in the mobile drawer. */
export function Sidebar({ nav, name, mailto, drawer }: Props) {
  const pathname = clean(usePathname() || "/");
  const palette = usePalette();

  return (
    <>
      {!drawer && <Ident name={name} />}

      <nav className={drawer ? "nav nav-drawer" : "nav"} aria-label={drawer ? "Site menu" : "Site"}>
        {nav.map((group, gi) => (
          <ul key={gi}>
            {group.items.map((item) =>
              item.children?.length ? (
                <Section key={item.href} item={item} pathname={pathname} />
              ) : (
                <li key={item.href}>
                  <NavLink item={item} pathname={pathname} />
                </li>
              ),
            )}
            {/* On a phone the bar has no room for the Email link it carries on a wide window, so it is a row here. */}
            {drawer && gi === nav.length - 1 && (
              <li>
                <NavLink item={{ label: "Email", href: mailto, icon: "mail" }} pathname={pathname} />
              </li>
            )}
          </ul>
        ))}
      </nav>

      {/* Utilities: search and theme, after the places to go. */}
      <div className="side-foot">
        <button
          type="button"
          className="search"
          onClick={() => palette.open()}
          onPointerEnter={palette.warm}
          onFocus={palette.warm}
          aria-keyshortcuts="Meta+K Control+K"
        >
          <SearchIcon />
          <span>Search</span>
          <ModK />
        </button>
        <ThemeSwitch compact={!drawer} />
      </div>
    </>
  );
}
