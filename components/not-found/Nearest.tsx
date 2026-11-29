"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { useEffect, useMemo, useState } from "react";
import { usePalette } from "@/components/palette/PaletteProvider";
import { searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { PageIcon } from "@/components/kit/PageIcon";
import type { KitIconName } from "@/components/kit/Icon";
import { lookOfProject, lookOfResearch, type Look } from "@/lib/kit/looks";

const SECTION: Record<string, KitIconName> = { now: "now", projects: "projects", research: "research", about: "about" };

/** The icon of the page a path leads to: a project's or an entry's own, else its section's. */
function lookOf(href: string): Partial<Look> {
  const [section, slug] = href.split("/").filter(Boolean);
  if (slug && section === "projects") return lookOfProject(slug);
  if (slug && section === "research") return lookOfResearch(slug);
  return { icon: SECTION[section] ?? "home" };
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

/**
 * The part of the 404 page that needs the browser. The exported 404.html is
 * served for every unknown address, so it cannot know which one was asked
 * for: it renders neutral copy, a plain search button and the four stable
 * links. Once mounted it reads the real address from the window, names it,
 * and swaps the links for the closest pages in the search index.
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
            <article className="row row-icon" role="listitem" key={m.href}>
              <span className="row-ic">
                <PageIcon {...lookOf(m.href!)} size="md" />
              </span>
              <div className="row-top">
                <h3>
                  <Link href={m.href!}>{m.title}</Link>
                </h3>
                <span className="go" aria-hidden="true">
                  <span className="go-l">Open </span>→
                </span>
              </div>
              <p>
                {/* The address is worth showing beside the one that was mistyped; on the default list it is noise. */}
                {matches.length > 0 && <span className="nf-url">{m.href}</span>}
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
  { title: "About", subtitle: "What I work on, experience, skills and my resume.", href: "/about/" },
  { title: "Now", subtitle: "What I’m doing at the moment, and my commit timeline.", href: "/now/" },
];
