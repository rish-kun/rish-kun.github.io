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
