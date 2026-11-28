"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Hue } from "@/content/wiki";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageIcon } from "@/components/ui/PageIcon";
import { searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";

/** A page's icon and hue, keyed by its path in the `pages` prop. */
export interface NearPage {
  icon: IconName;
  hue: Hue;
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
    if (out.length >= 4) break;
  }
  return out.slice(0, 4);
}

type Suggestion = Pick<SearchItem, "title" | "subtitle" | "href">;

const FALLBACK: Suggestion[] = [
  { title: "Projects", subtitle: "What I’m building now, and the systems I’ve shipped.", href: "/projects/" },
  { title: "Research", subtitle: "Studies and working notes.", href: "/research/" },
  { title: "About me", subtitle: "What I work on, experience, skills and my resume.", href: "/about/" },
  { title: "Now", subtitle: "What I’m doing at the moment, and my commit timeline.", href: "/now/" },
];

/**
 * The part of the 404 page that needs the browser. The exported 404.html is
 * served for every unknown address, so it can't know which one was asked
 * for: it renders neutral copy, a plain search button and four stable
 * links. Once mounted it reads the real address from the window, names it,
 * and swaps the links for the closest pages in the search index. Because
 * the first client render is the same as the server's, the page hydrates
 * without a text mismatch.
 */
export function Nearest({ pages }: { pages: Record<string, NearPage> }) {
  const { index, load, open } = usePalette();
  const [pathname, setPathname] = useState<string | null>(null);
  const words = useMemo(() => (pathname ? wordsFrom(pathname) : ""), [pathname]);

  useEffect(() => {
    setPathname(window.location.pathname);
    void load();
  }, [load]);

  const matches = useMemo(() => (index && words ? nearest(index, words) : []), [index, words]);
  const rows: Suggestion[] = matches.length ? matches : FALLBACK;

  return (
    <>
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
          <Icon name="search" size={14} />
          {words ? `Search for “${words}”` : "Search the site"}
        </button>
        <Link className="btn" href="/">
          Go home
        </Link>
      </div>

      <section className="nf-near" aria-labelledby="nearest">
        <div className="sec-h">
          <h2 id="nearest" aria-live="polite">
            {matches.length ? "Did you mean" : "Good places to start"}
          </h2>
        </div>
        <div className="rows" role="list">
          {rows.map((m) => {
            const page = pages[m.href ?? ""];
            return (
              <article className="row" role="listitem" key={m.href}>
                <div className="row-top">
                  <PageIcon icon={page?.icon ?? "file"} hue={page?.hue ?? "grey"} />
                  <h3>
                    <Link href={m.href!}>{m.title}</Link>
                  </h3>
                  <span className="go" aria-hidden="true">
                    Open →
                  </span>
                </div>
                <p>
                  {m.subtitle} <span className="nf-url">{m.href}</span>
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
