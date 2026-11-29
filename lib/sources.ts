/**
 * Turns a source string ("semantic-cache · README.md, “SIMD vs scalar”")
 * into a link when the source is public. Private sources return null and
 * are shown as text only. Pure: used by the Fact receipt in the browser.
 */
const PUBLIC_REPOS = new Set(["semantic-cache", "claude-tracker", "hushnote", "contextcon"]);
const OWNER = "rish-kun";

export interface SourceLink {
  href: string;
  /** Link text, e.g. "Open on GitHub". */
  label: string;
}

/** GitHub's heading anchor: lower case, punctuation dropped, spaces to hyphens. */
const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/ /g, "-");

export function sourceLink(source: string): SourceLink | null {
  const [head, ...restParts] = source.split(" · ");
  const rest = restParts.join(" · ");
  if (/^resume$/i.test(head)) return { href: "/resume.pdf", label: "Open the resume (PDF)" };
  if (head === "timeline.json") return { href: "/now/#activity", label: "See the commit timeline" };
  if (PUBLIC_REPOS.has(head) && rest) {
    const [path, ...where] = rest.split(", ");
    const quoted = where.join(", ").match(/“([^”]+)”/);
    const lines = where.join(", ").match(/lines? (\d+)(?:[–-](\d+))?/);
    const hash = quoted && /\.md$/i.test(path) ? `#${anchor(quoted[1])}` : lines ? `#L${lines[1]}${lines[2] ? `-L${lines[2]}` : ""}` : "";
    return { href: `https://github.com/${OWNER}/${head}/blob/main/${path}${hash}`, label: "Open on GitHub" };
  }
  return null;
}
