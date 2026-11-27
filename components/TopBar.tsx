"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { config } from "@/config";

const links = [
  { href: "/", label: "Overview" },
  { href: "/projects/", label: "Projects" },
  { href: "/about/", label: "About" },
];

function toggleTheme() {
  const root = document.documentElement;
  const current =
    root.dataset.theme ??
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for this page only.
  }
}

export default function TopBar() {
  const pathname = usePathname() ?? "/";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, ""));

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-bg">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display text-[0.95rem] font-semibold text-ink"
          aria-label={`${config.fullName}, home`}
        >
          <span
            aria-hidden="true"
            className="grid h-7 w-7 place-items-center rounded-sm bg-ink font-mono text-xs font-medium text-bg"
          >
            rv
          </span>
          <span className="hidden sm:inline">{config.fullName}</span>
        </Link>

        <nav aria-label="Primary" className="flex h-full flex-1 items-stretch gap-1 sm:gap-2">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center px-2 text-sm transition-colors sm:px-3 ${
                  active ? "font-medium text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-px h-0.5 bg-accent sm:inset-x-3"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <a
          href={config.resumePath}
          className="hidden text-sm text-muted transition-colors hover:text-ink sm:block"
        >
          Resume (PDF)
        </a>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Switch between light and dark theme"
          title="Switch theme"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-sm border border-rule text-muted transition-colors hover:border-ink hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}
