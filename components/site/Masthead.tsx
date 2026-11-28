import Link from "next/link";
import { nav, site } from "@/content/site";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

/** Wordmark, four links and the theme toggle, closed by an ink rule. On every page. */
export function Masthead() {
  return (
    <header className="wrap mast">
      <div className="mast-row">
        <Link href="/" className="wordmark" aria-label={`${site.name}, home`}>
          {site.name}
        </Link>
        <nav className="nav" aria-label="Primary">
          <NavLinks items={nav} />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
