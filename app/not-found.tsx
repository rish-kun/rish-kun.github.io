import type { Metadata } from "next";
import { allPages } from "@/lib/pages";
import { Nearest, type NearPage } from "@/components/not-found/Nearest";
import { Cover, Icon, Page, PageIcon } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn’t exist. Search the site, or start from Home, Projects or Research.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const pages = allPages();
  // What the client part needs to draw a page's icon beside a suggestion. Small and serialisable.
  const icons: Record<string, NearPage> = Object.fromEntries(
    pages.map((p) => [p.href, { icon: p.icon, hue: p.hue ?? "grey" }]),
  );

  return (
    <Page
      cover={
        <Cover
          hue="grey"
          label={`The ${pages.length} pages of this site as tiles, and an empty slot for the address that isn’t one of them.`}
          note={`The ${pages.length} pages that exist, and the one that doesn’t`}
        >
          <span className="nf-tiles" aria-hidden="true">
            {pages.map((p) => (
              <i key={p.href} className={`h-${p.hue ?? "grey"}`}>
                <Icon name={p.icon} size={15} />
              </i>
            ))}
            <i className="none">?</i>
          </span>
        </Cover>
      }
      icon={<PageIcon size="lg" icon="compass" />}
    >
      <header className="page-head">
        <p className="eyebrow">
          <span className="num">404</span> <i aria-hidden="true" />
          Page not found
        </p>
        <h1 className="h1 h1-doc">This page isn’t here, but the rest of the site is.</h1>
        <Nearest pages={icons} />
      </header>
    </Page>
  );
}
