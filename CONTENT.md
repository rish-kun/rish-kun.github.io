# Adding content

All content lives in typed files under `content/`. Pages read from them, so every change below is a one-file edit. Write in first person and only state facts you can trace to a README, the resume or `docs/copy/portfolio-copy.md`.

| I want to… | Edit |
|---|---|
| Change my name, positioning line, email, links | `content/site.ts` → `site` |
| Change the Home "Now" items | `content/site.ts` → `now` |
| Change the About text | `content/site.ts` → `about` (one string per paragraph) |
| Add or edit a project | `content/projects.ts` → `projects` |
| Add or edit a role, skill group or school | `content/experience.ts` |
| Add a research entry | new file in `content/research/`, then register it in `content/research/index.ts` |
| Replace the resume | overwrite `public/resume.pdf` |

## A project

Append an object to `projects` in `content/projects.ts`. The type is `Project` in `content/types.ts`.

```ts
{
  slug: "my-project",          // page becomes /projects/my-project/
  name: "my-project",
  year: "2027",
  order: 90,                   // larger = listed earlier
  group: "also-built",         // "start-here" | "also-built" | "bits-pilani"
  kind: "systems",             // "systems" | "agents" | "tools" | "campus"
  visibility: "public",        // "private" shows "Private" and no links
  summary: "One sentence.",
  details: ["How it works, one paragraph per point."],
  figures: [{ value: "10.9", unit: "ms", label: "what it measures, with conditions" }], // up to three
  stack: ["Go", "PostgreSQL"],
  links: [{ label: "GitHub", href: "https://github.com/…" }],  // [] for private work
  research: ["entry-slug"],    // optional
  selected: true,              // optional: show on Home under Selected work
}
```

## A research entry

1. Create `content/research/<slug>.ts` that default-exports a `ResearchEntry` (type in `content/research/types.ts`). Copy an existing entry as a start.
2. Import it in `content/research/index.ts` and add it to the `entries` array.

`number` sets the series number (No. 03…). `type` is `study`, `paper`, `notes` or `experiment`. `status` is `working-notes`, `in-progress` or `published`. Give `date.month` only if you know it. `body` is a list of typed blocks (heading, paragraph, list, table, figure, code, quote, note). Home shows the two newest entries and hides the section when there are none.

To add a new type or status, add it to the union and its label map in `content/research/types.ts`.

## A role

Add an object to `roles` in `content/experience.ts`, newest first. `snapshot: true` also shows it on Home.

## Japanese and Devanagari text

Japanese appears only as short glosses beside English labels (for example Research 研究) and Devanagari only as पिलानी. If you add or change one, keep it a short standard noun, pass it through the `ja` prop or the `Gloss` / `Ja` / `Hi` components so it gets the right font and `lang`, and add it to the list in the design notes.

## Previewing

```sh
pnpm exec next dev -p 47831    # or: pnpm exec next build, then serve out/
```

`?theme=dark` or `?theme=light` forces a theme for one page view.

## Research: writing an entry body

`body` is a list of blocks; the page numbers sections, notes, tables and figures for you.

| Block | What it gives |
|---|---|
| `{ kind: "heading", id, text }` | A numbered section, listed in Contents. `level: 3` is an unnumbered sub-heading. |
| `{ kind: "paragraph", text, note? }` | A paragraph. `note` becomes a numbered sidenote: in the margin on wide screens, under the paragraph otherwise. |
| `{ kind: "list", items, ordered? }` | A dash or numbered list. |
| `{ kind: "table", head, rows, caption?, numeric?, mono? }` | A table. `numeric` lists the right-aligned column indexes, `mono` the mono ones (default: the first; `[]` for none). |
| `{ kind: "figure", id, caption, figure }` | A figure. `figure.type` is `bars` (grouped bars with values), `flow` (steps with arrows, optional `loop`) or `panels` (bounded boxes with an `across` line). |
| `{ kind: "code", code, lang?, caption? }` | A code block. Lines starting with `#` or `//` are dimmed. |
| `{ kind: "quote", text, by? }`, `{ kind: "note", text, label? }` | A pull quote, and a set-off remark such as a caveat. |

Inside any text: `` `code` ``, `**strong**`, `*em*`, `[label](href)`, `[@2]` to cite source no. 2 from `sources`, and `[^]` to place a paragraph's note number (it goes at the end if you leave it out). A source without `href` is shown unlinked, for private material.

The index adapts as it grows: a plain list in series order at first, a type filter from five entries of more than one type, and year groups (newest first) once entries span more than one year. With no entries the index shows `researchEmpty` and Home hides its research section.

## Project pages, the commit record and share images

A project page is built from the same object in `content/projects.ts`. These optional fields fill it in:

| Field | Shows as |
|---|---|
| `story` | "What and why", first person, one string per paragraph |
| `detailTitles` | Short titles for the numbered steps in `details`, same order |
| `tables` | Numbered tables under "Numbers". Put the conditions in `caption`; `numeric` right-aligns columns, `mono` sets them in mono |
| `role` | A "Role" line in the header. Leave it out unless it is sourced |
| `timeline` | Labels from `content/timeline.json`; their commits become the "Commits" strip |
| `note` | The line shown where links would be, for private work |

Hand-made pictures are registered by slug in `components/projects/visuals.tsx`: `specimen` is a recreated piece of the interface under the header (label made-up numbers with `SampleTag` and say so in the caption), and `diagram` opens "How it works". A project with no entry there has neither and still looks complete.

**Commit record.** `/projects/#record` loads the live `timeline.json` from the profile repository and falls back to `content/timeline.json`. To refresh the bundled copy, overwrite that file with the live one. `lib/timeline.ts` is where a label gets folded into a broader theme (`FOLD`) and where links are dropped from anything not marked public.

**Share images.** `public/og/<slug>.png`, `projects.png`, `about.png`, `default.png` and `app/apple-icon.png` are generated. After adding a project or changing a summary:

```sh
pnpm exec next build && node scripts/og-images.mjs   # needs Google Chrome, installs nothing
```

A page gets complete metadata from `pageMeta()` in `lib/meta.ts`; pass `image` to use its own share image, otherwise it gets `default.png`.
