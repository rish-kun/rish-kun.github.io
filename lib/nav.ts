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
  children?: NavItem[];
}

export interface NavGroup {
  items: NavItem[];
}

/** How many research entries the sidebar lists under Research. */
const RESEARCH_IN_NAV = 5;

/**
 * The sidebar, built from the content files. Every top-level row is a real
 * destination (Projects, Research and About are links, not headings); pinned
 * projects and the newest research entries are listed under their section.
 * Groups only add a little space between them.
 */
export function buildNav(): NavGroup[] {
  return [
    {
      items: [
        { label: "Home", href: "/" },
        { label: "Now", href: "/now/" },
      ],
    },
    {
      items: [
        {
          label: "Projects",
          href: "/projects/",
          count: projects.length,
          children: pinnedProjects.map((p) => ({ label: p.name, href: projectHref(p.slug) })),
        },
      ],
    },
    {
      items: [
        {
          label: "Research",
          href: "/research/",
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
          children: [
            { label: "Experience", href: "/about/#experience" },
            { label: "Contact", href: "/about/#contact" },
          ],
        },
        { label: "Resume", href: site.resume, ext: "PDF ↗" },
      ],
    },
  ];
}

/** Path → title, for the breadcrumb in the top bar. */
export function routeTitles(): Record<string, string> {
  const titles: Record<string, string> = {
    "/": "Home",
    "/now/": "Now",
    "/projects/": "Projects",
    "/research/": "Research",
    "/about/": "About",
  };
  for (const p of projects) titles[projectHref(p.slug)] = p.name;
  for (const e of research) titles[researchHref(e.slug)] = e.title;
  return titles;
}
