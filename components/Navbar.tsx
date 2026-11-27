"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { config } from "@/config";

const navLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
];

const linkClass =
  "inline-flex min-h-11 items-center text-sm underline-offset-[6px] transition-colors hover:text-ink hover:underline";

export default function Navbar() {
  // With trailingSlash the pathname is "/projects/"; compare without it.
  const pathname = (usePathname() ?? "/").replace(/\/+$/, "") || "/";

  return (
    <header className="border-b border-line">
      <nav
        aria-label="Primary"
        className="container-site grid grid-cols-[auto_1fr] items-center gap-4 py-2 lg:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          href="/"
          aria-label={`${config.fullName}, home`}
          className="inline-flex min-h-11 items-center justify-self-start text-lead font-bold tracking-tight text-ink transition-colors hover:text-accent-ink"
        >
          {config.name.toLowerCase()}.
        </Link>

        <ul className="flex items-center gap-5 justify-self-end sm:gap-8 lg:justify-self-center">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`${linkClass} ${
                    active ? "font-semibold text-ink underline" : "text-muted"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          <li>
            <a
              href={config.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className={`${linkClass} text-muted`}
            >
              Resume
            </a>
          </li>
        </ul>

        <a
          href={`mailto:${config.email}`}
          className="hidden min-h-11 items-center justify-self-end text-sm text-muted transition-colors hover:text-ink lg:inline-flex"
        >
          {config.email}
        </a>
      </nav>
    </header>
  );
}
