"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Contents, ContentsItem } from "@/lib/nav";
import { SmartLink } from "@/components/ui/SmartLink";
import { SearchIcon } from "@/components/ui/Icons";
import { usePalette, useShortcutLabel } from "@/components/palette/PaletteProvider";
import { ThemeSwitch } from "./ThemeSwitch";
import { useSections } from "./useSections";

interface Props {
  contents: Contents;
  name: string;
  place: string;
  /** "drawer" is the phone menu: larger targets, no name block, no section list. */
  mode?: "side" | "drawer";
  /** Shown first in the drawer: the two things a recruiter came for. */
  priority?: { label: string; href: string }[];
}

const clean = (p: string) => (p.endsWith("/") ? p : `${p}/`);

export function Ident({ name, place }: { name: string; place: string }) {
  return (
    <Link href="/" className="ident" aria-label={`${name}, start of the handbook`}>
      <img src="/img/rishit-avatar.jpg" alt="" width={34} height={34} />
      <span>
        <b>{name}</b>
        <span>{place}</span>
      </span>
    </Link>
  );
}

const WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** The table of contents. Rendered in the desktop column and again in the mobile drawer. */
export function Sidebar({ contents, name, place, mode = "side", priority }: Props) {
  const pathname = clean(usePathname() || "/");
  const palette = usePalette();
  const shortcut = useShortcutLabel();
  const live = useSections();

  // Sections of the page on screen: known at build for most pages, read from the page for the rest.
  const pageNo = contents.pages[pathname]?.no;
  const sections =
    mode === "drawer" || !pageNo
      ? []
      : (contents.sections[pathname] ?? live.sections.map((s, i) => ({ ...s, no: `${pageNo}.${i + 1}` })));

  const sectionList = (key: string) =>
    sections.length > 0 && (
      <ol className="toc-secs" key={key}>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="toc-sec" aria-current={live.active === s.id ? "location" : undefined}>
              <span className="toc-n">{s.no}</span>
              <span className="toc-t">{s.title}</span>
            </a>
          </li>
        ))}
      </ol>
    );

  const row = (item: ContentsItem, cls: string, current: boolean, inside = false) => (
    <SmartLink
      href={item.href}
      className={inside ? `${cls} in` : cls}
      aria-current={current ? "page" : undefined}
    >
      <span className="toc-n">{item.no}</span>
      <span className="toc-t">{item.label}</span>
      {item.tail && (
        <>
          <span className="toc-d" aria-hidden="true" />
          <span className="toc-c">{item.tail}</span>
        </>
      )}
    </SmartLink>
  );

  return (
    <>
      {mode === "side" && <Ident name={name} place={place} />}

      {priority && (
        <div className="drawer-pri">
          {priority.map((p) => (
            <SmartLink key={p.href} href={p.href} className="btn">
              {p.label}
            </SmartLink>
          ))}
        </div>
      )}

      <button type="button" className="search" onClick={() => palette.open()} aria-keyshortcuts="Meta+K Control+K">
        <SearchIcon />
        <span>Search the handbook</span>
        <kbd aria-hidden="true">{shortcut}</kbd>
      </button>

      <nav className="toc" aria-label="Contents">
        <h2 className="toc-h">Contents</h2>
        <ul>
          {contents.chapters.map((ch) => {
            const here = pathname === ch.href;
            const within = ch.href !== "/" && pathname.startsWith(ch.href);
            const children = (ch.children ?? []).filter((c) => {
              if (c.href.includes("#")) return !here || mode === "drawer";
              return c.pinned || within;
            });
            const hidden = (ch.children ?? []).filter((c) => !c.href.includes("#") && !c.pinned && !within);
            return (
              <li key={ch.no}>
                {row(ch, "toc-ch", here, within && !here)}
                {here && sectionList(ch.no)}
                {children.length > 0 && (
                  <ul>
                    {children.map((c) => {
                      const current = pathname === c.href;
                      return (
                        <li key={c.no}>
                          {row(c, "toc-pg", current)}
                          {current && sectionList(c.no)}
                        </li>
                      );
                    })}
                    {hidden.length > 0 && (
                      <li>
                        <Link href={ch.href} className="toc-pg toc-more">
                          <span className="toc-n" />
                          <span className="toc-t">
                            {hidden[0].no}
                            {hidden.length > 1 ? ` to ${hidden[hidden.length - 1].no}` : ""}, {WORDS[hidden.length] ?? hidden.length} more
                          </span>
                        </Link>
                      </li>
                    )}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <h2 className="toc-h toc-app">Appendices</h2>
        <ul>
          {contents.appendices.map((a) => (
            <li key={a.no}>
              {row(a, "toc-ch toc-ap", pathname === a.href)}
              {pathname === a.href && sectionList(a.no)}
            </li>
          ))}
        </ul>
      </nav>

      <div className="side-foot">
        <ThemeSwitch />
        <p>
          Every number here has a source. <Link href="/numbers/">Appendix B</Link> lists them all.{" "}
          <button type="button" className="print-btn" onClick={() => window.print()}>
            Print this page
          </button>
        </p>
      </div>
    </>
  );
}
