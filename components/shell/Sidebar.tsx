"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavGroup, NavItem } from "@/lib/nav";
import type { PageSection } from "@/lib/sections/types";
import { SmartLink } from "@/components/ui/SmartLink";
import { SearchIcon } from "@/components/ui/Icons";
import { useActiveSection } from "@/components/ui/OnThisPage";
import { usePalette } from "@/components/palette/PaletteProvider";
import { ThemeSwitch } from "./ThemeSwitch";

export interface ActivityData {
  bars: { label: string; total: number; initial: string }[];
  total: number;
}

interface Props {
  nav: NavGroup[];
  /** Path → sections of that page (lib/sections). */
  sections: Record<string, PageSection[]>;
  /** Path → page title, for a page that is not listed in the nav. */
  titles: Record<string, string>;
  activity: ActivityData;
  name: string;
  place: string;
}

export const cleanPath = (p: string) => (p.endsWith("/") ? p : `${p}/`);

const isPage = (href: string) => href.startsWith("/") && !href.includes("#") && !/\.[a-z0-9]+$/i.test(href);

/** `aria-current="page"` is for the exact page only. */
export const isCurrent = (item: NavItem, pathname: string) => isPage(item.href) && item.href === pathname;

/** The reader is somewhere under this link (a project page, under Projects). */
export const isWithin = (item: NavItem, pathname: string) =>
  isPage(item.href) && item.href !== "/" && item.href !== pathname && pathname.startsWith(item.href);

export function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  return (
    <SmartLink
      href={item.href}
      aria-current={isCurrent(item, pathname) ? "page" : undefined}
      data-within={isWithin(item, pathname) || undefined}
    >
      <span>{item.label}</span>
      {item.count !== undefined && (
        <span className="count" aria-label={`${item.count} in total`}>
          {item.count}
        </span>
      )}
      {item.ext && (
        <span className="ext" aria-hidden="true">
          {item.ext}
        </span>
      )}
    </SmartLink>
  );
}

export function Ident({ name, place }: { name: string; place: string }) {
  return (
    <Link href="/" className="ident" aria-label={`${name}, home`}>
      <img src="/img/rishit-avatar.jpg" alt="" width={32} height={32} />
      <span>
        <b>{name}</b>
        <span>{place}</span>
      </span>
    </Link>
  );
}

/** "⌘K" on Apple hardware, "Ctrl K" elsewhere. Starts as ⌘K so the server and first paint agree. */
export function useShortcutLabel() {
  const [label, setLabel] = useState("⌘K");
  useEffect(() => {
    if (!/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) setLabel("Ctrl K");
  }, []);
  return label;
}

/** Sections of the current page, listed under its link. This is "On this page". */
function Sections({ items }: { items: PageSection[] }) {
  const active = useActiveSection(items.map((s) => s.id));
  return (
    <ul className="sub secs" aria-label="On this page">
      {items.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}>
            <span>{s.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The desktop sidebar: who I am, search, the whole site, and where you are in it. */
export function Sidebar({ nav, sections, titles, activity, name, place }: Props) {
  const pathname = cleanPath(usePathname() || "/");
  const palette = usePalette();
  const shortcut = useShortcutLabel();
  const max = Math.max(1, ...activity.bars.map((b) => b.total));
  const here = sections[pathname];

  return (
    <>
      <Ident name={name} place={place} />
      <button
        type="button"
        className="search"
        onClick={() => palette.open()}
        onPointerEnter={palette.preload}
        onFocus={palette.preload}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <SearchIcon />
        <span>Search everything</span>
        <kbd aria-hidden="true">{shortcut}</kbd>
      </button>

      <nav className="nav" aria-label="Site">
        {nav.map((group, gi) => (
          <div key={group.title ?? gi}>
            {group.title && <h2>{group.title}</h2>}
            <ul>
              {group.items.map((item) => {
                // An anchor into the page you are on is already in the section list above it.
                if (here && item.href.startsWith(`${pathname}#`)) return null;
                const current = isCurrent(item, pathname);
                const children = [...(item.children ?? [])];
                // A page under this link that the nav does not list still shows where you are.
                if (isWithin(item, pathname) && !children.some((c) => c.href === pathname)) {
                  const title = titles[pathname];
                  if (title) children.push({ label: title, href: pathname });
                }
                return (
                  <li key={item.href}>
                    <NavLink item={item} pathname={pathname} />
                    {current && here && <Sections items={here} />}
                    {children.length > 0 && (
                      <ul className="sub">
                        {children.map((child) => (
                          <li key={child.href}>
                            <NavLink item={child} pathname={pathname} />
                            {child.href === pathname && here && <Sections items={here} />}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="side-foot">
        <Link
          href="/now/#activity"
          className="act"
          aria-label={`Commit timeline: ${activity.total.toLocaleString("en-US")} commits in the latest ${activity.bars.length} months.`}
        >
          <span className="act-bars" aria-hidden="true">
            {activity.bars.map((b, i) => (
              <i
                key={b.label}
                className={i === activity.bars.length - 1 ? "cur" : undefined}
                style={{ height: `${(b.total / max) * 100}%` }}
                title={`${b.label}: ${b.total.toLocaleString("en-US")}`}
              />
            ))}
          </span>
          <span className="act-t" aria-hidden="true">
            <b>{activity.total.toLocaleString("en-US")}</b> commits
            <span>latest {activity.bars.length} months</span>
          </span>
        </Link>
        <ThemeSwitch />
      </div>
    </>
  );
}
