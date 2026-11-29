import { projects, pinnedProjects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";
import { lookOfProject, lookOfResearch, pageIcon, type Hue } from "@/lib/kit/looks";
import type { KitIconName } from "@/components/kit/Icon";

export interface NavItem {
  label: string;
  href: string;
  /** Mono count on the right. */
  count?: number;
  /** Mono note on the right ("PDF"). */
  ext?: string;
  /** The row's glyph. With a hue it sits on a tinted tile (a project or a research entry); without, it is a plain line icon. */
  icon?: KitIconName;
  hue?: Hue;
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
        { label: "Home", href: "/", icon: pageIcon.home },
        { label: "Now", href: "/now/", icon: pageIcon.now },
      ],
    },
    {
      items: [
        {
          label: "Projects",
          href: "/projects/",
          count: projects.length,
          icon: pageIcon.projects,
          children: pinnedProjects.map((p) => ({ label: p.name, href: projectHref(p.slug), ...lookOfProject(p.slug) })),
        },
      ],
    },
    {
      items: [
        {
          label: "Research",
          href: "/research/",
          count: research.length || undefined,
          icon: pageIcon.research,
          children: research
            .slice(0, RESEARCH_IN_NAV)
            .map((e) => ({ label: e.navTitle ?? e.title, href: researchHref(e.slug), ...lookOfResearch(e.slug) })),
        },
      ],
    },
    {
      items: [
        {
          label: "About",
          href: "/about/",
          icon: pageIcon.about,
          children: [
            { label: "Experience", href: "/about/#experience", icon: "briefcase" },
            { label: "Contact", href: "/about/#contact", icon: pageIcon.email },
          ],
        },
        { label: "Resume", href: site.resume, ext: "PDF", icon: pageIcon.resume },
      ],
    },
  ];
}

/** Path → glyph, for the breadcrumb in the top bar. A project or entry page shows its section's glyph. */
export const routeIcons: Record<string, KitIconName> = {
  "/": pageIcon.home,
  "/now/": pageIcon.now,
  "/projects/": pageIcon.projects,
  "/research/": pageIcon.research,
  "/about/": pageIcon.about,
};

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
