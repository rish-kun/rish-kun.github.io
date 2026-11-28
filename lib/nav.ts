import type { IconName } from "@/components/ui/Icon";
import { flagshipProjects, projects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";
import { lookOfProject, lookOfResearch, type Hue } from "@/content/wiki";
import { routeMeta } from "./pages";

/** One row of the page tree. */
export interface TreeNode {
  label: string;
  href: string;
  icon: IconName;
  /** Set for projects and research entries: the icon sits on a tinted tile. */
  hue?: Hue;
  /** Count on the right. */
  count?: number;
  /** Small note on the right ("PDF"). */
  note?: string;
  children?: TreeNode[];
}

export interface Tree {
  /** "Start here": the two projects I point people at first. */
  pinned: TreeNode[];
  pages: TreeNode[];
}

/**
 * The page tree, built from the content files. Every project and research
 * entry is a child of its database; About's sections are anchors.
 */
export function buildTree(): Tree {
  const projectNode = (p: (typeof projects)[number]): TreeNode => ({
    label: p.name,
    href: projectHref(p.slug),
    ...lookOfProject(p.slug),
  });

  return {
    pinned: flagshipProjects.map(projectNode),
    pages: [
      { label: "Home", href: "/", icon: "home" },
      { label: "Now", href: "/now/", icon: "now" },
      {
        label: "Projects",
        href: "/projects/",
        icon: "db",
        count: projects.length,
        children: projects.map(projectNode),
      },
      {
        label: "Research",
        href: "/research/",
        icon: "flask",
        count: research.length || undefined,
        children: research.map((e) => ({
          label: e.navTitle ?? e.title,
          href: researchHref(e.slug),
          ...lookOfResearch(e.slug),
        })),
      },
      { label: "Numbers", href: "/numbers/", icon: "hash" },
      {
        label: "About me",
        href: "/about/",
        icon: "user",
        children: [
          { label: "Experience", href: "/about/#experience", icon: "briefcase" },
          { label: "Skills", href: "/about/#skills", icon: "stack" },
          { label: "Education", href: "/about/#education", icon: "cap" },
          { label: "Contact", href: "/about/#contact", icon: "mail" },
        ],
      },
      { label: "Resume", href: site.resume, icon: "file", note: "PDF" },
    ],
  };
}

/** Path → title, kept for anything that only needs the names. */
export function routeTitles(): Record<string, string> {
  return Object.fromEntries(Object.entries(routeMeta()).map(([href, m]) => [href, m.title]));
}
