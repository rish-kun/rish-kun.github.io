"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { ThemeToggle } from "./ThemeToggle";

/** Name in the margin, three words on the measure, theme in the aside. */
export function Nav() {
  const pathname = usePathname() ?? "/";
  return (
    <header className="wrap grid3 top">
      <Link href="/" className="name c-margin" aria-current={pathname === "/" ? "page" : undefined}>
        {site.name}
      </Link>
      <nav className="nav c-measure" aria-label="Primary">
        {site.nav.map((item) => (
          <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="tools c-aside">
        <ThemeToggle />
      </div>
    </header>
  );
}
