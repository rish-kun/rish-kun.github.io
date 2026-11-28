import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { log, standing, type NowRow } from "@/content/now";
import { projects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { bodies } from "@/components/projects/bodies";
import { pageInfo, type PageInfo } from "./pages";

/**
 * The link index behind "Mentioned in". Built at build time, never by
 * hand, from two places:
 *
 *  1. the content files: Now rows that link to a page, and the
 *     project ↔ research relations;
 *  2. the prose itself: every paragraph in the page and body files below
 *     that links to another page. The sentence holding the link is quoted.
 *
 * Server only (it reads source files); import it from server components.
 */
export interface Backlink {
  from: PageInfo;
  /** The section of the linking page, when the source names one. */
  where?: string;
  /** The linking sentence, split around the link text. */
  quote?: { before: string; match: string; after: string };
  /** Used instead of a quote for a relation that is a property, not a sentence. */
  note?: string;
}

interface RawLink {
  from: string;
  to: string;
  where?: string;
  text?: string;
  /** The words of the link itself. */
  anchor?: string;
  note?: string;
}

const clean = (href: string) => {
  const p = href.split("#")[0].split("?")[0];
  return p.endsWith("/") ? p : `${p}/`;
};

/* ---------- 1. links stated in the content files ---------- */

function fromContent(): RawLink[] {
  const out: RawLink[] = [];

  const row = (r: NowRow, where: string) => {
    if (!r.link || !r.link.href.startsWith("/")) return;
    const sentence = `${r.lead}${r.rest}`.trim();
    const named = sentence.toLowerCase().includes(r.link.label.toLowerCase());
    out.push({
      from: "/now/",
      to: clean(r.link.href),
      where,
      text: named ? sentence : `${sentence} ${r.link.label}.`,
      anchor: r.link.label,
    });
  };
  standing.forEach((r) => row(r, "Right now"));
  log.forEach((r) => row(r, r.when));

  for (const p of projects) {
    for (const slug of p.research ?? []) {
      out.push({ from: projectHref(p.slug), to: researchHref(slug), note: "Listed as this project’s research." });
    }
  }
  for (const e of research) {
    if (e.project) {
      out.push({ from: researchHref(e.slug), to: projectHref(e.project), note: "Its “Project” property points here." });
    }
  }
  return out;
}

/* ---------- 2. links written in the prose ---------- */

const ROOT = process.cwd();

/** Function name → project slug, for the body file that holds several projects. */
const bodyOwner = new Map<string, string>();
for (const [slug, body] of Object.entries(bodies)) {
  for (const fn of [body.Overview, body.How]) {
    if (fn?.name) bodyOwner.set(fn.name, projectHref(slug));
  }
}

function proseFiles(): { file: string; page?: string }[] {
  const files: { file: string; page?: string }[] = [
    { file: "app/page.tsx", page: "/" },
    { file: "app/about/page.tsx", page: "/about/" },
    { file: "app/now/page.tsx", page: "/now/" },
    { file: "app/numbers/page.tsx", page: "/numbers/" },
  ];
  const dir = "components/projects/bodies";
  for (const name of safeList(dir)) {
    if (!name.endsWith(".tsx")) continue;
    const slug = name.replace(/\.tsx$/, "");
    files.push({ file: `${dir}/${name}`, page: projects.some((p) => p.slug === slug) ? projectHref(slug) : undefined });
  }
  for (const e of research) files.push({ file: `content/research/${e.slug}/body.tsx`, page: researchHref(e.slug) });
  return files;
}

function safeList(dir: string): string[] {
  try {
    return readdirSync(path.join(ROOT, dir));
  } catch {
    return [];
  }
}

function safeRead(file: string): string {
  try {
    return readFileSync(path.join(ROOT, file), "utf8");
  } catch {
    return "";
  }
}

const HREF = /href=(?:"(\/[^"]*)"|\{(projectHref|researchHref)\("([^"]+)"\)\})/g;

/** JSX → the words a reader sees. Returns null when an expression is left that can't be read statically. */
function plain(jsx: string): string | null {
  const text = jsx
    .replace(/\{\s*"((?:[^"\\]|\\.)*)"\s*\}/g, "$1")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<[A-Za-z/][^<>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return /[{}<>]/.test(text) ? null : text;
}

function sentenceWith(text: string, anchor: string): string {
  const parts = text.split(/(?<=[.!?])\s+(?=[A-Z“"‘(])/);
  return parts.find((s) => s.includes(anchor)) ?? text;
}

function fromProse(): RawLink[] {
  const out: RawLink[] = [];
  for (const { file, page } of proseFiles()) {
    const src = safeRead(file);
    if (!src) continue;
    for (const m of src.matchAll(HREF)) {
      const at = m.index ?? 0;
      const to = clean(m[1] ?? (m[2] === "projectHref" ? projectHref(m[3]) : researchHref(m[3])));

      let from = page;
      if (!from) {
        const fns = [...src.slice(0, at).matchAll(/export function (\w+)/g)];
        from = bodyOwner.get(fns[fns.length - 1]?.[1] ?? "");
      }
      if (!from || from === to) continue;

      // Only a link inside a paragraph is a mention; buttons, rows and properties are not.
      const open = Math.max(src.lastIndexOf("<p>", at), src.lastIndexOf("<p ", at));
      const shut = src.indexOf("</p>", at);
      if (open < 0 || shut < 0 || src.slice(open, at).includes("</p>")) continue;

      const tagEnd = src.indexOf(">", at);
      const linkEnd = src.indexOf("</", tagEnd);
      const anchor = plain(src.slice(tagEnd + 1, linkEnd)) ?? "";
      const text = plain(src.slice(src.indexOf(">", open) + 1, shut));

      const headings = [...src.slice(0, at).matchAll(/<SectionHeader[^>]*?title="([^"]+)"/g)];
      out.push({
        from,
        to,
        where: headings[headings.length - 1]?.[1],
        text: text && anchor ? sentenceWith(text, anchor) : undefined,
        anchor,
      });
    }
  }
  return out;
}

/* ---------- the index ---------- */

let index: Map<string, Backlink[]> | null = null;

function build(): Map<string, Backlink[]> {
  const map = new Map<string, Backlink[]>();
  // Prose first: a quoted sentence beats a bare relation from the same page.
  for (const raw of [...fromProse(), ...fromContent()]) {
    const from = pageInfo(raw.from);
    if (!from || !pageInfo(raw.to) || raw.from === raw.to) continue;
    const list = map.get(raw.to) ?? [];
    const seen = list.find((b) => b.from.href === from.href);
    if (seen) {
      if (!seen.quote && raw.text && raw.anchor) seen.quote = split(raw.text, raw.anchor);
      continue;
    }
    list.push({
      from,
      where: raw.where,
      quote: raw.text && raw.anchor ? split(raw.text, raw.anchor) : undefined,
      note: raw.note,
    });
    map.set(raw.to, list);
  }
  const rank = (b: Backlink) => (b.from.kind === "research" ? 0 : b.from.kind === "project" ? 1 : 2);
  for (const list of map.values()) list.sort((a, b) => rank(a) - rank(b));
  return map;
}

function split(text: string, anchor: string): Backlink["quote"] {
  const i = text.indexOf(anchor);
  if (i < 0) return { before: text, match: "", after: "" };
  return { before: text.slice(0, i), match: anchor, after: text.slice(i + anchor.length) };
}

/** Every page that links to `href`, with the sentence that does it. */
export function backlinksTo(href: string): Backlink[] {
  index ??= build();
  return index.get(clean(href)) ?? [];
}

/** How many pages link to `href`. Computed, so it is safe to print. */
export const backlinkCount = (href: string) => backlinksTo(href).length;
