"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav, site } from "@/content/site";
import { ThemeToggle } from "./ThemeToggle";

/** Sticky top bar. The rule under it is the horizon at its smallest. */
export function Nav() {
  const pathname = usePathname() ?? "/";
  const [first, ...restName] = site.name.split(" ");

  return (
    <header className="nav">
      <div className="wrap">
        <Link className="brand" href="/" aria-label={`${site.name}, home`}>
          <i aria-hidden="true" />
          <span>
            {first}
            <span className="brand-rest"> {restName.join(" ")}</span>
          </span>
        </Link>
        <nav aria-label="Primary">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
      <div className="nav-rule" aria-hidden="true">
        <b />
      </div>
    </header>
  );
}
