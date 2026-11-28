# Adding content

All content lives in typed files under `content/`. Pages read from them; nothing is written into page components. Every fact should trace to the copy doc, a public README or the resume.

| I want to… | Edit |
|---|---|
| Change the headline, intro, contact links, nav | `content/site.ts` |
| Update what I'm doing now | `now` and `currently` in `content/site.ts` (bump `now.updated`) |
| State availability | `site.availability` in `content/site.ts` (null hides it everywhere) |
| Add or change a project | `content/projects.ts` |
| Add a research entry | a new file in `content/research/` + one line in `content/research/index.ts` |
| Add a role | `content/experience.ts` |
| Change the About text, skills, education | `content/about.ts` |
| Refresh commit data | replace `content/data/timeline.json` |

## Add a project

Append one object to `projects` in `content/projects.ts`. Required: `slug`, `name`, `year`, `area`, `visibility`, `summary`, `how` (one string per step), `numbers` (real figures only; may be empty), `stack`, `links` (empty for private work).

- `flagship: true` puts it first on the Projects page and on Home. A flagship can have a still: add a component in `components/stills/` and register it by slug in `components/stills/index.tsx`.
- `highlight: true` shows it on Home as a quiet row with its first three `numbers`.
- `research: "<slug>"` links it to a research entry.

The page `/projects/<slug>/` is generated from the array.

## Add a research entry

1. Create `content/research/<slug>.ts` exporting `meta` (type `ResearchMeta` in `content/research/schema.ts`): `slug`, `title`, `date`, `type` (`study | paper | notes | experiment`), `status` (`working-notes | in-progress | published`), `abstract`, `tags`, `links`, optional `project`.
2. Import it in `content/research/index.ts` and add it to `all`.

`date` takes `"2026"`, `"2026-11"` or `"2026-11-03"`. Use only the precision you can source. Lists sort by date, newest first. `draft: true` hides an entry. Home shows the latest two and hides the section when there are none.

## Add a role

Add one object to `experience` in `content/experience.ts` (newest first): `id`, `title`, `org`, `context`, `start`, `end` (`"Present"` for current), `bullets`, `snapshot` (the one-line version). `featured: true` shows it on Home. `project: "<slug>"` links to a project page.

## The stage cards on Home

The cards in `components/stage/` recreate project interfaces. Figures that are not real carry the "sample data" badge (`sample` on `StageCard`). The commit card is real: it reads `content/data/timeline.json`.

## Checks

`pnpm exec next build` type-checks every content file and regenerates all pages into `out/`.
