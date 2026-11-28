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
  title?: string;
  items: NavItem[];
}

/** How many research entries the sidebar lists before "All entries" is the only way in. */
const RESEARCH_IN_NAV = 5;

/**
 * The sidebar, built from the content files. Pinned projects and the
 * newest research entries appear on their own; a group with nothing in it
 * collapses to its single link.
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
      title: "Work",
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
      title: "Research",
      items: [
        {
          label: "All entries",
          href: "/research/",
          count: research.length || undefined,
          children: research
            .slice(0, RESEARCH_IN_NAV)
            .map((e) => ({ label: e.navTitle ?? e.title, href: researchHref(e.slug) })),
        },
      ],
    },
    {
      title: "About",
      items: [
        { label: "About me", href: "/about/" },
        { label: "Experience", href: "/about/#experience" },
        { label: "Contact", href: "/about/#contact" },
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
    "/about/": "About me",
  };
  for (const p of projects) titles[projectHref(p.slug)] = p.name;
  for (const e of research) titles[researchHref(e.slug)] = e.title;
  return titles;
}
