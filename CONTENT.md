# Editing content

Everything the site says lives in `content/`. Pages only lay it out. Each change
below is one file (research is one file plus one line in the registry).

Every fact must trace to `docs/copy/portfolio-copy.md`, a public repo README or
the resume. If you cannot source a number, leave it out.

## Add a project — `content/projects.ts`

Add one object to the `projects` array. Order in the array is display order.

```ts
{
  slug: "my-project",              // URL: /projects/my-project/
  name: "my-project",
  year: "2026",
  kind: "Systems",                 // Systems | Developer tool | Agents | Production | App
  visibility: "public",            // "private" shows “Private” and no links
  flagship: false,                 // true → “Start here” group on /projects/
  selected: false,                 // true → shown on Home under Selected work
  blurb: "One sentence for list rows.",
  summary: "The full one-line summary for the detail page.",
  evidence: { value: "~10.9 ms", caption: "to scan 100,000 × 768-d" },
  how: ["One paragraph per step. `backticks` mark code."],
  numbers: [["2.99×", "over the scalar kernel"]],   // optional
  stack: ["C++20", "CMake"],
  links: [{ label: "GitHub", href: "https://github.com/…" }],
}
```

### The evidence figure

Each row shows one number in the right-hand column. Rules:

- It must be sourced. No source → `{ value: "—", caption: "no results claimed yet" }`.
- `value` ≤ 10 characters, `caption` ≤ 26 characters (the column is 208px wide).

## Add a research entry — `content/research/`

1. Create `content/research/<slug>.tsx`:

```tsx
import type { ResearchMeta } from "./types";

export const meta: ResearchMeta = {
  slug: "my-entry",                 // URL: /research/my-entry/
  title: "…",
  date: "2026",                     // "YYYY", "YYYY-MM" or "YYYY-MM-DD" — only as precise as you can source
  type: "Study",                    // Study | Paper | Notes | Experiment
  status: "Working notes",          // Working notes | In progress | Published
  summary: "One or two sentences for list rows.",
  abstract: "The full abstract for the entry page.",
  tags: ["Evals"],
  evidence: { value: "0 of 3", caption: "models cleared the bar" },
  hasResults: true,                 // false → hollow dot, nothing claimed
  project: "semantic-cache",        // optional: slug in content/projects.ts
  links: [{ label: "Source", href: "https://…" }],
};

export function Body() {
  return <>{/* long-form body, written with the prose components */}</>;
}
```

2. Register it in `content/research/index.ts`: import the file and add it to
   `registry`. Entries sort newest first; registry order breaks ties.

With zero entries the index shows “Nothing published yet.” and Home drops the
Research section.

## Add a role, a skill, a school — `content/experience.ts`

- `roles`: add an object (`title`, `org`, `dates`, `context`, `bullets`). Set
  `home: true` to include it in the Home snapshot. `dates` ≤ 24 characters.
- `skills`: four groups of plain lists.
- `education`: degree, school, place, dates.

## Change the intro, Now, contact or links — `content/site.ts`

- `statement` and `intro`: `lead` is set in the dark tone, `rest` in the quiet one.
- `now.items`: the Now list. Update `now.updated` (`YYYY-MM`) when you change it.
- `links`, `contact`, `nav`, `clocks`.

## Refresh the commit pulse — `content/timeline.json`

Overwrite it with
`https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json`.
Home reads the last 8 months at build time (`lib/timeline.ts`).

## Files

- `public/resume.pdf` — the resume (no phone number).
- `public/portrait.jpg` — the About photo (466×520).

## Research: writing an entry body

Pieces live in `components/research` (import from `@/components/research`);
`Noted`, `NoteRef`, `Dashes` and `TextLink` come from `@/components/ui`.

A body is a list of sections. The headings are numbered and the table of
contents (“On this page”) is built from the same list:

```tsx
export const Body = longform([
  {
    id: "method",                  // the #anchor
    title: "Method",
    body: (
      <>
        <p>Plain paragraphs. `code`, <strong>strong</strong>.<Cite id="a" /></p>
        <Noted n={1} note={<>A sidenote. It follows the paragraph on small screens.</>}>
          A paragraph with a note.<NoteRef n={1} />
        </Noted>
      </>
    ),
  },
  { id: "sources", title: "Sources", body: <Sources items={[{ id: "a", title: "…", href: "…" }]} /> },
]);
```

Each `body` is a fragment of block elements (no wrapper `<div>`): that is what
gives them their spacing.

| Piece | Use |
|---|---|
| `Noted` + `NoteRef` | Numbered sidenote: in the aside at ≥1024px, after the paragraph below that. Keep notes short, and not on consecutive paragraphs. |
| `Cite` + `Sources` | Lettered sources (`a`, `b`…) listed at the end. Every number in an entry should reach one. |
| `Figure n caption` | Numbered figure. `wide` spans the measure and the aside. |
| `DataTable n caption head rows` | Numbered table; numbers are mono and right-aligned. `wide` as above. Put the columns that matter first: it scrolls sideways on phones. `<Miss>` marks a value that misses a stated bar (say so in the caption). |
| `Code label` | Code block from a template string; `#` comments are quiet. |
| `DatasetGrid`, `PairedBars`, `Steps`, `Boundaries` | The four figure kinds used so far: a one-cell-per-item grid, paired bars on one scale, a numbered sequence, and a host/sandbox diagram. All take data as props. |

Do not put a sidenote on the paragraph next to a `wide` figure or table; they
use the same space.

### How the index grows

`/research/` changes shape on its own (`components/research/ResearchIndex.tsx`):
no entries → one sentence; 1–6 → a flat list; 7 or more → grouped by year with
the year in the margin; a type filter appears once two types have two entries
each. Home shows the latest two and drops the section at zero.
