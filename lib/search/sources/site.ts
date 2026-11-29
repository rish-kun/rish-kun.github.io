import { site, mailto } from "@/content/site";
import { experience, formatRange } from "@/content/experience";
import { skills } from "@/content/about";
import type { SearchItem } from "../types";

/** Pages, experience and actions. Owned by the foundation. */
export function siteItems(): SearchItem[] {
  const allSkills = skills.flatMap((s) => s.tools).join(" ");

  const pages: SearchItem[] = [
    { id: "page-home", group: "Pages", title: "Home", href: "/", suggested: true },
    { id: "page-now", group: "Pages", title: "Now", subtitle: "Current work and commit timeline", href: "/now/", keywords: "changelog log activity commits timeline", suggested: true },
    { id: "page-projects", group: "Pages", title: "Projects", subtitle: "Developer tools, backends, and AI agents", href: "/projects/", keywords: "work", suggested: true },
    { id: "page-research", group: "Pages", title: "Research", subtitle: "Evaluation studies and design notes", href: "/research/", keywords: "writing papers notes", suggested: true },
    { id: "page-about", group: "Pages", title: "About", subtitle: "Background, experience, skills, and resume", href: "/about/", keywords: "about me bio story tokyo pilani", suggested: true },
    { id: "page-experience", group: "Pages", title: "Experience", subtitle: "Work history and roles", href: "/about/#experience", keywords: "work history jobs" },
    { id: "page-skills", group: "Pages", title: "Skills", subtitle: "Languages, backend, data, infrastructure", href: "/about/#skills", keywords: allSkills },
    { id: "page-education", group: "Pages", title: "Education", subtitle: "BITS Pilani, B.E. Computer Science", href: "/about/#education", keywords: "school university degree journey" },
    { id: "page-how-i-work", group: "Pages", title: "How I work", subtitle: "Verification, negative results, and rules for agents", href: "/about/#how-i-work", keywords: "principles manual method evals" },
    { id: "page-colophon", group: "Pages", title: "Colophon", subtitle: "Type, graph paper, drawings, and sources", href: "/about/#colophon", keywords: "fonts design credits built with" },
    { id: "page-contact", group: "Pages", title: "Contact", subtitle: site.email, href: "/about/#contact" },
    { id: "page-activity", group: "Pages", title: "Commit timeline", subtitle: "Monthly commits, latest 8 months", href: "/now/#activity", keywords: "github activity chart" },
  ];

  const roles: SearchItem[] = experience.map((r) => ({
    id: `exp-${r.id}`,
    group: "Experience",
    title: r.title,
    subtitle: r.org,
    hint: formatRange(r.start, r.end),
    href: `/about/#exp-${r.id}`,
    keywords: `${r.context} ${r.bullets.join(" ")}`,
  }));

  const roleNumbers: SearchItem[] = experience.flatMap((r) =>
    (r.numbers ?? []).map((n, i) => ({
      id: `exp-${r.id}-n${i}`,
      group: "Numbers" as const,
      title: n.value,
      subtitle: n.label,
      hint: r.org.split(",")[0],
      href: `/about/#exp-${r.id}`,
    })),
  );

  const actions: SearchItem[] = [
    { id: "act-copy-email", group: "Actions", title: "Copy email address", subtitle: site.email, action: "copy-email", keywords: "mail contact", suggested: true },
    { id: "act-email", group: "Actions", title: "Write me an email", subtitle: site.email, href: mailto, keywords: "mail contact hello" },
    { id: "act-resume", group: "Actions", title: "Open resume", hint: "PDF", href: site.resume, keywords: "cv download", suggested: true },
    { id: "act-github", group: "Actions", title: "Open GitHub", subtitle: site.github.handle, hint: "↗", href: site.github.href, keywords: "code repos", suggested: true },
    { id: "act-linkedin", group: "Actions", title: "Open LinkedIn", subtitle: site.linkedin.handle, hint: "↗", href: site.linkedin.href },
    { id: "act-theme-light", group: "Actions", title: "Use light theme", action: "theme-light", keywords: "appearance mode" },
    { id: "act-theme-dark", group: "Actions", title: "Use dark theme", action: "theme-dark", keywords: "appearance mode night" },
    { id: "act-theme-system", group: "Actions", title: "Follow system theme", action: "theme-system", keywords: "appearance mode auto" },
  ];

  return [...pages, ...roles, ...roleNumbers, ...actions];
}
