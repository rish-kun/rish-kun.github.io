"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePalette } from "@/components/palette/PaletteProvider";
import { searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";

/** "/projects/semantic-cach/" → "semantic cach". The last segment is what was meant. */
function wordsFrom(pathname: string): string {
  const last = pathname.split("/").filter(Boolean).pop() ?? "";
  let text = last;
  try {
    text = decodeURIComponent(last);
  } catch {
    // A malformed escape: use it as typed.
  }
  return text.replace(/\.[a-z0-9]+$/i, "").replace(/[-_+.]+/g, " ").trim();
}

/** The address as a reader would type it, with escapes decoded where they can be. */
function readable(pathname: string): string {
  try {
    return decodeURI(pathname);
  } catch {
    return pathname;
  }
}

/** Pages whose title starts like the mistyped one, widening until something matches. */
function nearest(index: SearchItem[], words: string): SearchItem[] {
  const pages = index.filter((i) => i.href?.startsWith("/") && !i.href.includes("#") && i.group !== "Numbers");
  const tokens = words.split(" ").filter((t) => t.length > 1);
  const tries = [words, ...tokens, ...tokens.map((t) => t.slice(0, Math.max(3, Math.ceil(t.length * 0.6))))];
  const seen = new Set<string>();
  const out: SearchItem[] = [];
  for (const q of tries) {
    if (!q) continue;
    for (const g of searchIndex(pages, q, 4)) {
      for (const item of g.items) {
        if (item.href && !seen.has(item.href)) {
          seen.add(item.href);
          out.push(item);
        }
      }
    }
    if (out.length >= 4) break;
  }
  return out.slice(0, 4);
}

/**
 * The part of the 404 page that needs the browser. The exported 404.html is
 * served for every unknown address, so it cannot know which one was asked
 * for: it renders neutral copy, a plain search button and the four stable
 * links. Once mounted it reads the real address from the window, prints
 * it, and swaps the links for the closest pages in the search index.
 */
export function Nearest() {
  const { index, load, open } = usePalette();
  const [pathname, setPathname] = useState<string | null>(null);
  const words = useMemo(() => (pathname ? wordsFrom(pathname) : ""), [pathname]);

  useEffect(() => {
    setPathname(window.location.pathname);
    void load();
  }, [load]);

  const matches = useMemo(() => (index && words ? nearest(index, words) : []), [index, words]);

  return (
    <>
      <p className="lede">Nothing lives at this address. The link may be old, or the address may have a typo.</p>

      {/* The address is unknown until the page runs in a browser, so the line is neutral until then. */}
      <p className="nf-req">
        <span>GET</span>
        <b>{pathname ? readable(pathname) : "this address"}</b>
        <span aria-hidden="true">→</span>
        <span className="nf-code">
          <span className="sr-only">returned </span>404 not found
        </span>
      </p>

      <div className="cta">
        <button type="button" className="btn btn-primary" onClick={() => open(words)}>
          {words ? `Search for “${words}”` : "Search the site"}
        </button>
        <Link className="btn" href="/">
          Go home
        </Link>
      </div>

      <section className="section nf-near" aria-labelledby="nearest">
        <div className="sec-h">
          <h2 id="nearest" aria-live="polite">
            {matches.length ? "Did you mean" : "Good places to start"}
          </h2>
        </div>
        <div className="rows" role="list">
          {(matches.length ? matches : FALLBACK).map((m) => (
            <article className="row" role="listitem" key={m.href}>
              <div className="row-top">
                <h3>
                  <Link href={m.href!}>{m.title}</Link>
                </h3>
                <span className="cmd">{m.href}</span>
                <span className="go" aria-hidden="true">
                  →
                </span>
              </div>
              {m.subtitle && <p>{m.subtitle}</p>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

const FALLBACK: Pick<SearchItem, "title" | "subtitle" | "href">[] = [
  { title: "Projects", subtitle: "What I’m building now, and the systems I’ve shipped.", href: "/projects/" },
  { title: "Research", subtitle: "Studies and working notes.", href: "/research/" },
  { title: "About me", subtitle: "What I work on, experience, skills and my résumé.", href: "/about/" },
  { title: "Changelog", subtitle: "What I’m building now, what I shipped, and my commit timeline.", href: "/changelog/" },
];
