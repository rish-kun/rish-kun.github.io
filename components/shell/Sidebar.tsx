"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavGroup, NavItem } from "@/lib/nav";
import { SmartLink } from "@/components/ui/SmartLink";
import { SearchIcon } from "@/components/ui/Icons";
import { usePalette } from "@/components/palette/PaletteProvider";
import { ThemeSwitch } from "./ThemeSwitch";

export interface ActivityData {
  bars: { label: string; total: number; initial: string }[];
  total: number;
}

interface Props {
  nav: NavGroup[];
  activity: ActivityData;
  name: string;
  place: string;
  /** Hide the name block (the mobile drawer renders its own header). */
  bare?: boolean;
}

const clean = (p: string) => (p.endsWith("/") ? p : `${p}/`);

function isCurrent(item: NavItem, pathname: string): boolean {
  if (item.href.includes("#") || !item.href.startsWith("/")) return false;
  if (item.href === pathname) return true;
  // A parent stays lit for children that are not listed under it.
  if (item.children && item.href !== "/" && pathname.startsWith(item.href)) {
    return !item.children.some((c) => c.href === pathname);
  }
  return false;
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  return (
    <SmartLink href={item.href} aria-current={isCurrent(item, pathname) ? "page" : undefined}>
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
      <img src="/img/rishit-avatar.jpg" alt="" width={30} height={30} />
      <span>
        <b>{name}</b>
        <span>{place}</span>
      </span>
    </Link>
  );
}

/** Everything inside the sidebar. Rendered in the desktop column and in the mobile drawer. */
export function Sidebar({ nav, activity, name, place, bare }: Props) {
  const pathname = clean(usePathname() || "/");
  const palette = usePalette();
  const max = Math.max(1, ...activity.bars.map((b) => b.total));

  return (
    <>
      {!bare && <Ident name={name} place={place} />}
      <button type="button" className="search" onClick={() => palette.open()} aria-keyshortcuts="Meta+K Control+K /">
        <SearchIcon />
        <span>Search everything</span>
        <kbd aria-hidden="true">⌘K</kbd>
      </button>

      <nav className="nav" aria-label="Site">
        {nav.map((group, gi) => (
          <div key={group.title ?? gi}>
            {group.title && <h2>{group.title}</h2>}
            <ul>
              {group.items.map((item) => (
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
          </div>
        ))}
      </nav>

      <div className="side-foot">
        <Link
          href="/now/#activity"
          className="act"
          aria-label={`${activity.total.toLocaleString("en-US")} commits in the last ${activity.bars.length} months. See the commit timeline.`}
        >
          <span className="act-bars" aria-hidden="true">
            {activity.bars.map((b, i) => (
              <i
                key={b.label}
                className={i === activity.bars.length - 1 ? "cur" : undefined}
                style={{ height: `${Math.max(7, (b.total / max) * 100)}%` }}
                title={`${b.label}: ${b.total.toLocaleString("en-US")}`}
              />
            ))}
          </span>
          <span className="act-ax" aria-hidden="true">
            {activity.bars.map((b) => (
              <span key={b.label}>{b.initial}</span>
            ))}
          </span>
          <p aria-hidden="true">
            <b>{activity.total.toLocaleString("en-US")}</b> commits · last {activity.bars.length} months
          </p>
        </Link>
        <ThemeSwitch />
      </div>
    </>
  );
}
