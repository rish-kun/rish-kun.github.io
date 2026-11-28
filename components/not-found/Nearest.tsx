"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Line, Lines } from "@/components/ui/Lines";
import { searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";

/** One line of the handbook's contents, passed in by the page so this file ships no content. */
export interface ContentsLine {
  no: string;
  title: string;
  href: string;
  tail?: string;
  sub?: string;
}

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
    if (out.length >= 3) break;
  }
  return out.slice(0, 3);
}

/**
 * The 404 page. It is a client component because the exported 404.html is
 * served for every unknown address, so the HTML cannot know which one was
 * asked for: it prints neutral copy, a plain search button and the contents.
 * Once mounted it reads the real address from the window, names it, and
 * lists the nearest sections from the search index above the contents.
 */
export function Nearest({ contents }: { contents: ContentsLine[] }) {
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
      <header className="page-head">
        <p className="nf-no" aria-hidden="true">
          404
        </p>
        <p className="eyebrow">Page not found</p>
        <h1 className="h1 h1-doc">This page isn’t in the handbook.</h1>
        <p className="lede">
          {pathname ? (
            <>
              Nothing lives at <span className="nf-path">{pathname}</span>.
            </>
          ) : (
            "Nothing lives at this address."
          )}{" "}
          The link may be old, or the address may have a typo.
        </p>

        <div className="cta">
          <button type="button" className="btn btn-primary" onClick={() => open(words)}>
            {words ? `Search for “${words}”` : "Search the handbook"}
          </button>
          <Link className="btn" href="/">
            Start here
          </Link>
        </div>
      </header>

      <div aria-live="polite">
        {matches.length > 0 && (
          <section className="nf-near" aria-labelledby="nearest">
            <div className="sec-h">
              <h2 id="nearest">Nearest sections</h2>
            </div>
            <Lines label="Nearest sections">
              {matches.map((m) => (
                <Line key={m.href} no={m.no} title={m.title} href={m.href!} tail={m.hint} sub={m.subtitle} />
              ))}
            </Lines>
          </section>
        )}
      </div>

      <section className="nf-near" aria-labelledby="nf-contents">
        <div className="sec-h">
          <h2 id="nf-contents">Contents</h2>
        </div>
        <Lines label="Contents">
          {contents.map((c) => (
            <Line key={c.href} no={c.no} title={c.title} href={c.href} tail={c.tail} sub={c.sub} />
          ))}
        </Lines>
      </section>
    </>
  );
}
