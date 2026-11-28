# Editing this site

Everything you read on the site comes from the files in `content/`. Pages and
components only lay it out. To change the site, edit one content file, run
`pnpm exec next build`, and commit.

| I want to…                        | Edit                                   |
| --------------------------------- | -------------------------------------- |
| change my headline, "currently" line, intro, "Right now", nav, contact links | `content/site.ts` |
| change the three interface cards on the home stage | `content/stage.ts` (sample data is marked; keep it marked) |
| add or edit a project             | `content/projects.ts`                  |
| add or edit a role                | `content/experience.ts`                |
| change About text, skills, education | `content/about.ts`                  |
| publish a research entry          | `content/research/` (see below)        |
| refresh the bundled commit data   | `content/data/timeline.json`           |
| replace the résumé                | `public/resume.pdf` (no phone number)  |

## Headlines

Headlines are about the present: what I build and what I am working on now.
Background (Tokyo, school) goes lower on About, never in a headline. The site
does not state availability; there is a TODO for it at the top of `home` in
`content/site.ts`.

## Inline text ("rich" fields)

Fields marked `rich` in the type comments accept four things and nothing else:

| Write                    | Get                                         |
| ------------------------ | ------------------------------------------- |
| `*guardrails and evals*` | italic                                      |
| `` `cctrack` ``          | inline code                                 |
| `[label](/projects/x/)`  | a link (internal or external)               |
| `[^2]`                   | a numbered note reference to `notes[1]`     |

## Add a project

Append an object to `projects` in `content/projects.ts`. TypeScript tells you
which fields are missing. Order in the file is the order on the site.

```ts
{
  slug: "my-project",            // becomes /projects/my-project/
  title: "My project",
  year: "2027",
  kind: "Systems",               // Developer tool | Systems | Production | AI agent | App
  strands: ["Backend"],          // Backend | Infrastructure | AI agents
  visibility: "public",          // "private" → no links, the site says so
  summary: "One line for rows.",
  deck: "One or two sentences for the header.",
  how: ["One paragraph per mechanism."],
  stats: [{ value: "10.9 ms", label: "to scan 100,000 vectors" }],  // sourced numbers only; [] is fine
  stack: ["C++20", "CMake"],
  links: [{ label: "GitHub", href: "https://github.com/…" }],
}
```

- `featured: true` makes it a flagship (leads the projects index).
- To show it on the home page, put its slug in `home.selectedWork` in
  `content/site.ts` (first = lead story, the rest = briefs).
- A flagship can have a figure: add a component in `components/figures/` and
  register it under the slug in `components/figures/index.ts`. Projects
  without a figure show their `stats` instead.

## Add a role

Add an object to `experience` in `content/experience.ts` (newest first).
`short` is the one sentence shown on Home; `context` and `bullets` show on About.

## Publish a research entry

1. Create `content/research/<slug>.ts` exporting `meta` (type `ResearchMeta`,
   defined in `content/research/types.ts`): title, date, type
   (`study | paper | notes | experiment`), status
   (`complete | working-notes | in-progress`), abstract, tags, links.
2. Register it in `content/research/index.ts` (import it and add it to `all`).
3. Write the body as described in `content/research/README.md` (added with the
   research pages).

Dates: `date.year` is required. Add `date.month` only when it is sourced —
without it the site prints just the year. `date.order` sorts entries within
the same year.

Home shows the latest three entries and hides the Research section when there
are none.

## Notes as evidence

Numbers in running text carry a note. Write `[^1]` in the text and add the
matching item to that page's `notes` array (`home.notes` in `content/site.ts`,
`about.notes` in `content/about.ts`) with a `source` link to the page that
backs the claim. If a claim has no source, it does not go on the site.

## Commit data

`content/data/timeline.json` is a copy of
<https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json>. The
site renders from the bundled copy and refreshes from that URL in the browser,
so the copy only needs updating occasionally.

## Design tokens

Colours, measures and timings live in `app/globals.css` under `TOKENS`.
`tailwind.config.ts` only maps utility names onto those variables.
