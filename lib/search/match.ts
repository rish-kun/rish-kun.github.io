import { SEARCH_GROUPS, type SearchGroup, type SearchItem } from "./types";

/**
 * Pure matching for the ⌘K palette. No DOM and no React, so it can also be
 * used by the 404 page to suggest nearest matches.
 */

/** Lower-case, and drop the punctuation people don't type ("6,000+" → "6000+", "₹2" → "2"). */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[,₹~’'“”"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreField(hay: string, token: string, weights: [number, number, number]): number {
  const i = hay.indexOf(token);
  if (i < 0) return 0;
  if (i === 0) return weights[0];
  const before = hay[i - 1];
  return /[\s\-/(.:·]/.test(before) ? weights[1] : weights[2];
}

/** "1", "2.1", "2.1.4", "a": something that could be a section address. */
const ADDRESS = /^(?:\d+(?:\.\d+)*\.?|[a-z])$/;

/**
 * A query that is an address ranks the page or section at that address
 * first, then everything under it in order ("2.1" → 2.1, 2.1.1, 2.1.2 …).
 */
function scoreAddress(item: SearchItem, query: string): number {
  if (!item.no || item.group === "Numbers" || !ADDRESS.test(query)) return 0;
  const no = item.no.toLowerCase();
  const q = query.replace(/\.$/, "");
  if (no === q) return 1000;
  if (/^\d/.test(q) && no.startsWith(`${q}.`)) return 600 - no.split(".").length * 20;
  return 0;
}

export function scoreItem(item: SearchItem, tokens: string[]): number {
  if (tokens.length === 1) {
    const byAddress = scoreAddress(item, tokens[0]);
    if (byAddress) return byAddress;
  }
  const title = normalize(item.title);
  const sub = normalize(item.subtitle ?? "");
  const extra = normalize(`${item.keywords ?? ""} ${item.hint ?? ""}`);
  let total = 0;
  for (const token of tokens) {
    const s =
      scoreField(title, token, [100, 60, 40]) ||
      scoreField(sub, token, [18, 14, 10]) ||
      scoreField(extra, token, [8, 6, 4]);
    if (!s) return 0;
    total += s;
  }
  // Shorter titles are closer matches for the same hit.
  return total + Math.max(0, 12 - Math.floor(title.length / 6));
}

export interface SearchResultGroup {
  group: SearchGroup;
  items: SearchItem[];
}

export function tokenize(query: string): string[] {
  return normalize(query).split(" ").filter(Boolean);
}

/** Ranked results, grouped in the fixed group order. Empty query → suggested items. */
export function searchIndex(index: SearchItem[], query: string, perGroup = 6): SearchResultGroup[] {
  const tokens = tokenize(query);
  const scored =
    tokens.length === 0
      ? index.filter((i) => i.suggested).map((item, order) => ({ item, score: 0, order }))
      : index
          .map((item, order) => ({ item, score: scoreItem(item, tokens), order }))
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score || a.order - b.order);

  const groups: SearchResultGroup[] = [];
  for (const group of SEARCH_GROUPS) {
    const items = scored.filter((r) => r.item.group === group).map((r) => r.item);
    if (items.length) groups.push({ group, items: tokens.length ? items.slice(0, perGroup) : items });
  }
  if (tokens.length === 0) return groups;

  // Put the group holding the best hit first, keep the rest in fixed order.
  const best = scored[0]?.item.group;
  return groups.sort((a, b) => Number(b.group === best) - Number(a.group === best));
}

/** Split `text` into plain and matched runs for highlighting. */
export function highlight(text: string, query: string): { text: string; hit: boolean }[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const marks: [number, number][] = [];
  for (const token of tokens) {
    const i = lower.indexOf(token);
    if (i >= 0) marks.push([i, i + token.length]);
  }
  if (!marks.length) return [{ text, hit: false }];
  marks.sort((a, b) => a[0] - b[0]);
  const out: { text: string; hit: boolean }[] = [];
  let pos = 0;
  for (const [a, b] of marks) {
    if (a < pos) continue;
    if (a > pos) out.push({ text: text.slice(pos, a), hit: false });
    out.push({ text: text.slice(a, b), hit: true });
    pos = b;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), hit: false });
  return out;
}
