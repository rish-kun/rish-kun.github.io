"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav, site } from "@/content/site";
import { cx } from "@/lib/cx";
import { Gloss } from "@/components/ui";
import { DayLineMini } from "./DayLine";
import { ThemeSwitch } from "./ThemeSwitch";

/** Pages that have their own Contact section with id="contact". */
const HAS_CONTACT = ["/", "/about/"];

export function Header() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const contactHref = HAS_CONTACT.includes(pathname) ? "#contact" : "/#contact";

  const item =
    "relative py-1 text-ink-2 transition-colors duration-fast ease-site hover:text-ink aria-[current=page]:text-ink " +
    "after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-ink " +
    "after:transition-transform after:duration-move after:ease-site hover:after:scale-x-100 aria-[current=page]:after:scale-x-100";

  return (
    <header className="wrap">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pb-4 pt-4 text-[14px] leading-5 sm:pt-6">
        <Link href="/" className="mr-auto font-semibold tracking-[-0.005em]" aria-current={isHome ? "page" : undefined}>
          {site.name}
        </Link>
        <nav
          aria-label="Primary"
          className="order-3 flex w-full gap-6 border-t border-rule pt-3 sm:order-none sm:w-auto sm:border-0 sm:pt-0"
        >
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={pathname.startsWith(n.href) ? "page" : undefined}
              className={item}
            >
              {n.label}
              <Gloss className="max-md:hidden">{n.ja}</Gloss>
            </Link>
          ))}
          <Link href={contactHref} className={item}>
            Contact
            <Gloss className="max-md:hidden">連絡</Gloss>
          </Link>
        </nav>
        <ThemeSwitch />
      </div>
      {/* The thread through the site: on inner pages the day line shrinks to a hairline. */}
      {isHome ? null : <DayLineMini />}
    </header>
  );
}
