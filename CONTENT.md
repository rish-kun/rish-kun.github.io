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
