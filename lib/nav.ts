import { projects, pinnedProjects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";

export interface NavItem {
  label: string;
  href: string;
  /** Mono count on the right. */
  count?: number;
  /** Mono note on the right ("PDF ↗"). */
  ext?: string;
  /** Second key of the "G then …" shortcut, e.g. "P". See lib/keys.ts. */
  chord?: string;
  children?: NavItem[];
}

export interface NavGroup {
  /** Optional label above the group. This design leaves it out: every section is its own link. */
  title?: string;
  items: NavItem[];
}

/** How many research entries the sidebar lists under "Research". */
const RESEARCH_IN_NAV = 5;

/**
 * The sidebar, built from the content files. Every section (Projects,
 * Research, About) is a real destination; pinned projects and the newest
 * research entries sit under their section.
 */
export function buildNav(): NavGroup[] {
  return [
    {
      items: [
        { label: "Home", href: "/", chord: "H" },
        { label: "Changelog", href: "/changelog/", chord: "C" },
      ],
    },
    {
      items: [
        {
          label: "Projects",
          href: "/projects/",
          chord: "P",
          count: projects.length,
          children: pinnedProjects.map((p) => ({ label: p.name, href: projectHref(p.slug) })),
        },
        {
          label: "Research",
          href: "/research/",
          chord: "R",
          count: research.length || undefined,
          children: research
            .slice(0, RESEARCH_IN_NAV)
            .map((e) => ({ label: e.navTitle ?? e.title, href: researchHref(e.slug) })),
        },
      ],
    },
    {
      items: [
        {
          label: "About",
          href: "/about/",
          chord: "A",
          children: [
            { label: "Experience", href: "/about/#experience" },
            { label: "Contact", href: "/about/#contact" },
          ],
        },
        { label: "Résumé", href: site.resume, ext: "PDF ↗" },
      ],
    },
  ];
}

/** Path → title, for anything that needs a page's name from its address. */
export function routeTitles(): Record<string, string> {
  const titles: Record<string, string> = {
    "/": "Home",
    "/changelog/": "Changelog",
    "/projects/": "Projects",
    "/research/": "Research",
    "/about/": "About",
  };
  for (const p of projects) titles[projectHref(p.slug)] = p.name;
  for (const e of research) titles[researchHref(e.slug)] = e.title;
  return titles;
}
