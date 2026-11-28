import { projects } from "@/content/projects";
import { site } from "@/content/site";

/**
 * Where a source string can be opened. Sources are written as
 * "<repo or document> · <path or section>", e.g.
 * "semantic-cache · README.md, “Vector search performance”". When the part
 * before the dot is a public repository, the resume or the commit data,
 * the receipt links to it; a private source stays as text.
 */
export interface SourceLink {
  href: string;
  label: string;
}

const repos = new Map<string, string>();
for (const p of projects) {
  if (p.visibility !== "public") continue;
  const repo = p.links.find((l) => /^https:\/\/github\.com\//.test(l.href));
  if (repo) repos.set(repo.href.replace(/\/$/, "").split("/").pop()!.toLowerCase(), repo.href);
}

export function sourceLink(source: string): SourceLink | undefined {
  const head = source.split("·")[0].trim().toLowerCase();
  const repo = repos.get(head);
  if (repo) return { href: repo, label: "Open the repository" };
  if (head === "resume") return { href: site.resume, label: "Open the resume" };
  if (head === "timeline.json") return { href: "/now/#activity", label: "See the commit timeline" };
  return undefined;
}
