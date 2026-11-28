"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePalette } from "@/components/palette/PaletteProvider";
import { Code, ExBody, Exhibit, Ln, Split } from "@/components/ui";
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

type Place = Pick<SearchItem, "title" | "subtitle" | "href">;

/** Pages that always exist. Shown until, and unless, the index finds something closer. */
const STABLE: Place[] = [
  { title: "Home", subtitle: "Who I am and what I’m doing now.", href: "/" },
  { title: "Projects", subtitle: "What I’m building now, and the systems I’ve shipped.", href: "/projects/" },
  { title: "Research", subtitle: "Studies and working notes.", href: "/research/" },
  { title: "About me", subtitle: "What I work on, experience, skills and my resume.", href: "/about/" },
];

/**
 * The 404 page. The exported 404.html is served for every unknown address,
 * so it cannot know which one was asked for: it renders neutral copy, a
 * plain search button, four stable links, and an error object that names
 * no path. Once mounted it reads the real address from the window, names
 * it on both sides, and swaps the stable links for the closest pages in
 * the search index.
 *
 * The pane shows the response the way a reference would. This is one of
 * the three places the site uses the API idiom, and the only status code.
 */
export function NotFound() {
  const { index, load, open } = usePalette();
  const [pathname, setPathname] = useState<string | null>(null);
  const words = useMemo(() => (pathname ? wordsFrom(pathname) : ""), [pathname]);

  useEffect(() => {
    setPathname(window.location.pathname);
    void load();
  }, [load]);

  const matches = useMemo(() => (index && words ? nearest(index, words) : []), [index, words]);
  const places: Place[] = matches.length ? matches : STABLE;
  const key = matches.length ? "did_you_mean" : "start_at";

  return (
    <Split
      as="div"
      paneLabel="what this address returned"
      pane={
        <Exhibit
          method={pathname ? "GET" : undefined}
          title={pathname ?? "this address"}
          status={{ tone: "bad", label: "404 Not Found" }}
          footnote="Every address listed here is a real page."
        >
          <ExBody>
            <Code label="The response for this address">
              <Ln>{"{"}</Ln>
              <Ln>
                {"  "}
                <span className="k">&quot;error&quot;</span>: <span className="bad">&quot;not_found&quot;</span>,
              </Ln>
              {pathname && (
                <Ln>
                  {"  "}
                  <span className="k">&quot;path&quot;</span>: &quot;{pathname}&quot;,
                </Ln>
              )}
              <Ln>
                {"  "}
                <span className="k">&quot;{key}&quot;</span>: [
              </Ln>
              {places.map((m, i) => (
                <Ln key={m.href}>
                  {"    "}&quot;<Link href={m.href!}>{m.href}</Link>&quot;{i < places.length - 1 ? "," : ""}
                </Ln>
              ))}
              <Ln>{"  ]"}</Ln>
              <Ln>{"}"}</Ln>
            </Code>
          </ExBody>
        </Exhibit>
      }
    >
      <header className="page-head">
        <p className="eyebrow">
          <span className="num">404</span>
          <i aria-hidden="true" />
          Page not found
        </p>
        <h1 className="h1 h1-doc">This page isn’t here, but the rest of the site is.</h1>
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
      </header>

      <section className="nf-near" aria-labelledby="nearest">
        <div className="sec-h">
          <h2 id="nearest" aria-live="polite">
            {matches.length ? "Did you mean" : "Good places to start"}
          </h2>
        </div>
        <div className="rows" role="list">
          {places.map((m) => (
            <article className="row" role="listitem" key={m.href}>
              <div className="row-top">
                <h3>
                  <Link href={m.href!}>{m.title}</Link>
                </h3>
                <span className="go" aria-hidden="true">
                  Open <span className="arr">→</span>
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
    </Split>
  );
}
