import { projects, pinnedProjects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";
import { lookOfProject, lookOfResearch, pageIcon, type Hue } from "@/lib/kit/looks";
import type { KitIconName } from "@/components/kit/Icon";

export interface NavItem {
  label: string;
  href: string;
  /** The row's glyph (lib/kit/looks.ts). */
  icon?: KitIconName;
  /** Set for a project or a research entry: the glyph sits on a tile in its hue. */
  hue?: Hue;
  /** Mono note on the right ("PDF ↗"). */
  ext?: string;
  children?: NavItem[];
  /** Show the list under this row by default, wherever the reader is. */
  open?: boolean;
}

export interface NavGroup {
  items: NavItem[];
}

/** How many research entries the sidebar lists under Research. */
const RESEARCH_IN_NAV = 5;

/**
 * The sidebar, built from the content files. Every top-level row is a real
 * destination (Projects, Research and About are links, not headings). The
 * pinned projects and the newest research entries are listed under their
 * section. Projects and Research show their lists by default; About shows
 * its list only while the reader is in it. The first group is the work and the person; the second is
 * the two side doors (what I'm doing this month, and the PDF).
 */
export function buildNav(): NavGroup[] {
  return [
    {
      items: [
        { label: "Home", href: "/", icon: pageIcon.home },
        {
          label: "Projects",
          open: true,
          href: "/projects/",
          icon: pageIcon.projects,
          children: pinnedProjects.map((p) => ({ label: p.name, href: projectHref(p.slug), ...lookOfProject(p.slug) })),
        },
        {
          label: "Research",
          open: true,
          href: "/research/",
          icon: pageIcon.research,
          children: research
            .slice(0, RESEARCH_IN_NAV)
            .map((e) => ({ label: e.navTitle ?? e.title, href: researchHref(e.slug), ...lookOfResearch(e.slug) })),
        },
        {
          label: "About",
          href: "/about/",
          icon: pageIcon.about,
          children: [
            { label: "Experience", href: "/about/#experience", icon: "briefcase" },
            { label: "Contact", href: "/about/#contact", icon: pageIcon.email },
          ],
        },
      ],
    },
    {
      items: [
        { label: "Activity & commits", href: "/now/", icon: pageIcon.now },
        { label: "Resume", href: site.resume, icon: pageIcon.resume, ext: "PDF ↗" },
      ],
    },
  ];
}

/** Path → title, for the breadcrumb in the top bar. */
export function routeTitles(): Record<string, string> {
  const titles: Record<string, string> = {
    "/": "Home",
    "/now/": "Activity & commits",
    "/projects/": "Projects",
    "/research/": "Research",
    "/about/": "About",
  };
  for (const p of projects) titles[projectHref(p.slug)] = p.name;
  for (const e of research) titles[researchHref(e.slug)] = e.title;
  return titles;
}
