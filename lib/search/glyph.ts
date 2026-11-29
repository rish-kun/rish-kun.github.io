import type { KitIconName } from "@/components/kit/Icon";
import { lookOfProject, lookOfResearch, type Hue } from "@/lib/kit/looks";
import type { SearchItem } from "./types";

const PAGE_ICON: Record<string, KitIconName> = {
  "/": "home",
  "/now/": "now",
  "/now/#activity": "now",
  "/projects/": "projects",
  "/research/": "research",
  "/about/": "about",
  "/about/#experience": "briefcase",
  "/about/#skills": "stack",
  "/about/#education": "cap",
  "/about/#contact": "mail",
};
const ACTION_ICON: Record<string, KitIconName> = {
  "copy-email": "link",
  "theme-light": "sun",
  "theme-dark": "moon",
  "theme-system": "sys",
};

/**
 * The glyph in front of a search result (⌘K, and the 404 page's
 * suggestions). A project or a research entry (and any number or section on
 * its page) carries its own glyph and hue, the same ones as its card and its
 * sidebar row; nothing is stored in the index.
 */
export function glyphOf(item: Partial<Pick<SearchItem, "href" | "group" | "action">>): { name: KitIconName; hue?: Hue } {
  const href = item.href ?? "";
  const work = /^\/(projects|research)\/([^/#]+)\//.exec(href);
  if (work) {
    const look = work[1] === "projects" ? lookOfProject(work[2]) : lookOfResearch(work[2]);
    return { name: item.group === "Numbers" ? "hash" : look.icon, hue: look.hue };
  }
  if (item.action) return { name: ACTION_ICON[item.action] ?? "term" };
  if (item.group === "Numbers") return { name: "hash" };
  if (item.group === "Experience") return { name: "briefcase" };
  if (href.startsWith("mailto:")) return { name: "mail" };
  if (href.endsWith(".pdf")) return { name: "resume" };
  if (href.includes("github.com")) return { name: "github" };
  if (href.includes("linkedin.com")) return { name: "linkedin" };
  return { name: PAGE_ICON[href] ?? "file" };
}
