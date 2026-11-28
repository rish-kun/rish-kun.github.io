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

/** How many research entries the sidebar lists before the index is the only way in. */
const RESEARCH_IN_NAV = 5;

/**
 * The sidebar, built from the content files, in groups set apart by space
 * rather than headings. Every top-level row is a real destination
 * (Overview, Now, Projects, Research, About me); pinned
 * projects and the newest research entries sit under their index. The
 * sections of the page you are on are added by the sidebar itself, from
 * lib/sections.
 */
export function buildNav(): NavGroup[] {
  return [
    {
      items: [
        { label: "Overview", href: "/" },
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
          // The full titles stay on the pages; `navTitle` is a sidebar-only short form.
          children: research
            .slice(0, RESEARCH_IN_NAV)
            .map((e) => ({ label: e.navTitle ?? e.title, href: researchHref(e.slug) })),
        },
      ],
    },
    {
      // Email and the resume are also in the top bar on every page, so Contact needs no row of its own.
      items: [
        { label: "About me", href: "/about/" },
        { label: "Experience", href: "/about/#experience" },
        { label: "Resume", href: site.resume, ext: "PDF ↗" },
      ],
    },
  ];
}

/** Path → title, shown after the address in the top bar. */
export function routeTitles(): Record<string, string> {
  const titles: Record<string, string> = {
    "/": "Overview",
    "/now/": "Now",
    "/projects/": "Projects",
    "/research/": "Research",
    "/about/": "About me",
  };
  for (const p of projects) titles[projectHref(p.slug)] = p.name;
  for (const e of research) titles[researchHref(e.slug)] = e.title;
  return titles;
}
