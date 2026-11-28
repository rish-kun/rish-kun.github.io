"use client";

import { usePathname } from "next/navigation";
import type { NavGroup, NavItem } from "@/lib/nav";
import { SmartLink } from "@/components/ui/SmartLink";
import { KeysSwitch, ThemeSwitch } from "./ThemeSwitch";

const clean = (p: string) => (p.endsWith("/") ? p : `${p}/`);
const isPage = (href: string) => href.startsWith("/") && !href.includes("#") && !/\.\w+$/.test(href);

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const page = isPage(item.href);
  // aria-current is for the exact page. A section whose child page is open is only marked as "within".
  const current = page && item.href === pathname;
  const within = page && !current && item.href !== "/" && pathname.startsWith(item.href);
  return (
    <SmartLink
      href={item.href}
      aria-current={current ? "page" : undefined}
      data-within={within ? "" : undefined}
      aria-keyshortcuts={item.chord ? `G ${item.chord}` : undefined}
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
      {item.chord && (
        <span className="chord" aria-hidden="true">
          <kbd>G</kbd>
          <kbd>{item.chord}</kbd>
        </span>
      )}
    </SmartLink>
  );
}

/** The desktop sidebar: the whole site as one list, then the two settings. */
export function Sidebar({ nav }: { nav: NavGroup[] }) {
  const pathname = clean(usePathname() || "/");

  return (
    <>
      <nav className="nav" aria-label="Site">
        {nav.map((group, gi) => (
          <ul key={gi}>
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
        ))}
      </nav>

      <div className="side-foot">
        <ThemeSwitch />
        <KeysSwitch />
      </div>
    </>
  );
}
