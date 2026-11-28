import type { IconName } from "@/components/ui/Icon";
import { projects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { lookOfProject, lookOfResearch, type Hue } from "@/content/wiki";

/**
 * The page registry: every page in the wiki with its title, icon and hue.
 * The tree, breadcrumbs, page links and backlinks all read it, so a page
 * looks the same wherever it is mentioned.
 */
export interface PageInfo {
  href: string;
  title: string;
  /** Shorter title for tight places (tree, breadcrumb). */
  short: string;
  icon: IconName;
  /** Projects and research entries have a hue; plain pages don't. */
  hue?: Hue;
  kind: "page" | "project" | "research";
  /** The section a page sits under, for breadcrumbs. */
  parent?: string;
}

const STATIC: PageInfo[] = [
  { href: "/", title: "Home", short: "Home", icon: "home", kind: "page" },
  { href: "/now/", title: "Now", short: "Now", icon: "now", kind: "page" },
  { href: "/projects/", title: "Projects", short: "Projects", icon: "db", kind: "page" },
  { href: "/research/", title: "Research", short: "Research", icon: "flask", kind: "page" },
  { href: "/numbers/", title: "Numbers", short: "Numbers", icon: "hash", kind: "page" },
  { href: "/about/", title: "About me", short: "About me", icon: "user", kind: "page" },
];

export function allPages(): PageInfo[] {
  return [
    ...STATIC,
    ...projects.map((p): PageInfo => {
      const look = lookOfProject(p.slug);
      return {
        href: projectHref(p.slug),
        title: p.name,
        short: p.name,
        icon: look.icon,
        hue: look.hue,
        kind: "project",
        parent: "/projects/",
      };
    }),
    ...research.map((e): PageInfo => {
      const look = lookOfResearch(e.slug);
      return {
        href: researchHref(e.slug),
        title: e.title,
        short: e.navTitle ?? e.title,
        icon: look.icon,
        hue: look.hue,
        kind: "research",
        parent: "/research/",
      };
    }),
  ];
}

const byHref = new Map(allPages().map((p) => [p.href, p]));

/** "/projects/semantic-cache/#numbers" → the semantic-cache page. */
export function pageInfo(href: string): PageInfo | undefined {
  const path = href.split("#")[0].split("?")[0];
  return byHref.get(path.endsWith("/") ? path : `${path}/`);
}

export interface RouteMeta {
  title: string;
  icon: IconName;
  hue?: Hue;
  parent?: string;
}

/** Path → what the top bar needs. Small and serialisable: it crosses into a client component. */
export function routeMeta(): Record<string, RouteMeta> {
  const out: Record<string, RouteMeta> = {};
  for (const p of allPages()) out[p.href] = { title: p.short, icon: p.icon, hue: p.hue, parent: p.parent };
  return out;
}

/** Ordered siblings for "2 / 8" in the top bar: one list per database. */
export function sequences(): string[][] {
  return [projects.map((p) => projectHref(p.slug)), research.map((e) => researchHref(e.slug))];
}
