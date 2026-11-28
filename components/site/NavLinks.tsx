"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/site";

/** Primary navigation. Marks the current section with aria-current. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname() ?? "/";
  return (
    <>
      {items.map((item) => {
        const isSection = !item.href.includes("#") && pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={isSection ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
