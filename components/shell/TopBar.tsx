"use client";

import Link from "next/link";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { MenuIcon, SearchIcon } from "@/components/ui/Icons";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Drawer, type DrawerProps } from "./Drawer";
import { useRef } from "react";

interface Props {
  name: string;
  /** Month of the commit snapshot as a version-like tag ("2026.11"), and its full date. */
  version: { tag: string; date: string };
  links: { label: string; href: string }[];
  resume: string;
  drawer: Omit<DrawerProps, "dialog" | "onSearch">;
}

export function Ident({ name }: { name: string }) {
  return (
    <Link href="/" className="ident" aria-label={`${name}, home`}>
      <img src="/img/rishit-avatar.jpg" alt="" width={28} height={28} />
      <b>{name}</b>
    </Link>
  );
}

/** The address of the page, as a path: "~ / research / evaluating-semantic-caching". */
function Crumbs({ pathname }: { pathname: string }) {
  const parts = pathname.split("/").filter(Boolean);
  let href = "/";
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {parts.length === 0 ? (
        <span aria-current="page">~</span>
      ) : (
        <Link href="/" aria-label="Home">
          ~
        </Link>
      )}
      {parts.map((part, i) => {
        href += `${part}/`;
        const last = i === parts.length - 1;
        return (
          <span key={href} className="crumb">
            <i aria-hidden="true">/</i>
            {last ? <span aria-current="page">{part}</span> : <Link href={href}>{part}</Link>}
          </span>
        );
      })}
    </nav>
  );
}

/**
 * The command bar across the top: who this is, where you are, the search
 * field that opens ⌘K, and the three links a recruiter wants. On phones it
 * is the name, a search button and the menu.
 */
export function TopBar({ name, version, links, resume, drawer }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  // The exported 404.html is one file for every unknown address, and the path differs between
  // the build and the browser. The route segment does not, so the path shown there is neutral.
  const missing = useSelectedLayoutSegment() === "/_not-found";
  const palette = usePalette();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <header className="top">
      <div className="top-brand">
        <Ident name={name} />
        <Link
          href="/changelog/#activity"
          className="ver"
          aria-label={`Commit data snapshot of ${version.date}. See the commit timeline.`}
          title={`Commit data snapshot: ${version.date}`}
        >
          {version.tag}
        </Link>
      </div>

      <div className="top-mid">
        <Crumbs pathname={missing ? "/404/" : pathname} />
        <button
          type="button"
          className="cmdk"
          onClick={() => palette.open()}
          onPointerEnter={palette.warm}
          onFocus={palette.warm}
          aria-keyshortcuts="Meta+K Control+K"
        >
          <SearchIcon />
          <span>Search or jump to…</span>
          <kbd aria-hidden="true">
            <span className="k-mac">⌘K</span>
            <span className="k-other">Ctrl K</span>
          </kbd>
        </button>
      </div>

      <nav className="top-links" aria-label="Profiles and résumé">
        {links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
        <a className="btn btn-s" href={resume}>
          Résumé
        </a>
      </nav>

      <div className="mob">
        <button type="button" className="icon-btn" aria-label="Search everything" onClick={() => palette.open()}>
          <SearchIcon size={18} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <MenuIcon />
        </button>
      </div>

      <Drawer
        {...drawer}
        dialog={dialog}
        onSearch={() => {
          dialog.current?.close();
          palette.open();
        }}
      />
    </header>
  );
}
