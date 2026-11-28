"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo } from "react";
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
 * The part of the 404 page that needs the browser: it reads the address,
 * looks for the closest pages in the ⌘K index, and offers to search.
 */
export function Nearest() {
  const pathname = usePathname() ?? "/";
  const { index, load, open } = usePalette();
  const words = useMemo(() => wordsFrom(pathname), [pathname]);

  useEffect(() => {
    void load();
  }, [load]);

  const matches = useMemo(() => (index && words ? nearest(index, words) : []), [index, words]);

  return (
    <>
      <p className="lede">
        Nothing lives at <span className="nf-path">{pathname}</span>. The link may be old, or the address may have a
        typo.
      </p>

      <div className="cta">
        <button type="button" className="btn btn-primary" onClick={() => open(words)}>
          {words ? `Search for “${words}”` : "Search the site"}
        </button>
        <Link className="btn" href="/">
          Go home
        </Link>
      </div>

      <section className="section" aria-labelledby="nearest" aria-live="polite">
        <div className="sec-h">
          <h2 id="nearest">{matches.length ? "Did you mean" : "Good places to start"}</h2>
        </div>
        <div className="rows" role="list">
          {(matches.length ? matches : FALLBACK).map((m) => (
            <article className="row" role="listitem" key={m.href}>
              <div className="row-top">
                <h3>
                  <Link href={m.href!}>{m.title}</Link>
                </h3>
                <span className="go" aria-hidden="true">
                  Open →
                </span>
              </div>
              <p>
                <span className="nf-url">{m.href}</span>
                {m.subtitle}
              </p>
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
  { title: "About me", subtitle: "What I work on, experience, skills and my resume.", href: "/about/" },
  { title: "Changelog", subtitle: "What I’m building now, what I shipped, and my commit timeline.", href: "/changelog/" },
];
