"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import type { NavGroup, NavItem } from "@/lib/nav";
import { SmartLink } from "@/components/ui/SmartLink";
import { SearchIcon } from "@/components/ui/Icons";
import { Icon } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import { usePalette } from "@/components/palette/PaletteProvider";
import { ThemeSwitch } from "./ThemeSwitch";

export interface ActivityData {
  bars: { label: string; total: number; initial: string }[];
  total: number;
}

export interface SidebarData {
  nav: NavGroup[];
  activity: ActivityData;
  name: string;
  place: string;
  resume: string;
  mailto: string;
}

interface Props extends SidebarData {
  /** The mobile drawer: no name block, a Resume and Email row first, larger targets, collapsed sub-lists. */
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

/** A drawer row with a sub-list: the link, and a button that shows or hides the list. */
function Collapsible({ item, pathname }: { item: NavItem; pathname: string }) {
  const id = useId();
  const [open, setOpen] = useState(() => stateOf(item, pathname) !== undefined);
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

export function Ident({ name, place }: { name: string; place: string }) {
  return (
    <Link href="/" className="ident" aria-label={`${name}, home`}>
      <img src="/img/rishit-avatar.jpg" alt="" width={28} height={28} />
      <span>
        <b>{name}</b>
        <span>{place}</span>
      </span>
    </Link>
  );
}

/** ⌘K on Apple devices, Ctrl K elsewhere; <html data-os> is set before paint (lib/theme.ts). */
export function ModK() {
  return (
    <kbd aria-hidden="true">
      <span className="k-mac">⌘K</span>
      <span className="k-other">Ctrl K</span>
    </kbd>
  );
}

/** Everything inside the sidebar. Rendered in the desktop column and, once opened, in the mobile drawer. */
export function Sidebar({ nav, activity, name, place, resume, mailto, drawer }: Props) {
  const pathname = clean(usePathname() || "/");
  const palette = usePalette();
  const max = Math.max(1, ...activity.bars.map((b) => b.total));
  const total = activity.total.toLocaleString("en-US");
  // The month under the pointer, if any: the line under the chart then reads that month instead of the total.
  const [hot, setHot] = useState<number | null>(null);
  const hotBar = hot === null ? undefined : activity.bars[hot];

  return (
    <>
      {!drawer && <Ident name={name} place={place} />}
      {drawer && (
        <div className="drawer-pri">
          <SmartLink className="btn btn-primary" href={resume}>
            Resume (PDF)
          </SmartLink>
          <SmartLink className="btn" href={mailto}>
            Email me
          </SmartLink>
        </div>
      )}
      <button
        type="button"
        className="search"
        onClick={() => palette.open()}
        onPointerEnter={palette.warm}
        onFocus={palette.warm}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <SearchIcon />
        <span>Search everything</span>
        <ModK />
      </button>

      <nav className={drawer ? "nav nav-drawer" : "nav"} aria-label={drawer ? "Site menu" : "Site"}>
        {nav.map((group, gi) => (
          <ul key={gi}>
            {group.items
              // The drawer already has Resume in its first row.
              .filter((item) => !(drawer && item.ext))
              .map((item) =>
                drawer && item.children?.length ? (
                  <Collapsible key={item.href} item={item} pathname={pathname} />
                ) : (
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
                ),
              )}
          </ul>
        ))}
      </nav>

      <div className="side-foot">
        <Link
          href="/now/#activity"
          className="act"
          aria-label={`Commit timeline: ${total} commits in the latest ${activity.bars.length} months. Open the full timeline.`}
        >
          <span className="act-h" aria-hidden="true">
            <span>Commit timeline</span>
            <span className="arr">→</span>
          </span>
          <span className="act-bars" aria-hidden="true" onPointerLeave={() => setHot(null)}>
            {activity.bars.map((b, i) => (
              <span
                key={b.label}
                className="act-col"
                data-cur={i === activity.bars.length - 1 ? "" : undefined}
                data-hot={i === hot ? "" : undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" || e.pointerType === "pen") setHot(i);
                }}
              >
                {/* Linear, with no floor: a month too small to draw shows the baseline only. */}
                <i style={{ height: `${(b.total / max) * 100}%` }} />
              </span>
            ))}
          </span>
          <span className="act-ax" aria-hidden="true">
            {activity.bars.map((b, i) => (
              <span key={b.label} data-hot={i === hot ? "" : undefined}>
                {b.initial}
              </span>
            ))}
          </span>
          <p aria-hidden="true">
            {hotBar ? (
              <>
                <b>{hotBar.total.toLocaleString("en-US")}</b> {hotBar.total === 1 ? "commit" : "commits"} · {hotBar.label}
              </>
            ) : (
              <>
                <b>{total}</b> commits · latest {activity.bars.length} months
              </>
            )}
          </p>
        </Link>
        <ThemeSwitch />
      </div>
    </>
  );
}
