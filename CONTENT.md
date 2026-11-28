# Adding content

Everything on the site is read from typed files in `content/`. Adding a project, a research entry or a role is a one-file change; the sidebar, Home, the changelog, the index pages and ⌘K search pick it up at the next build.

Two rules apply to every file:

- **Facts need a source.** A number goes on the site only if it is in a repo README, the resume, or `timeline.json`. `Metric.source` is required for that reason.
- **Dates need a source too.** If you don't have a real date, show the year or leave it out. Don't guess a month.

After any change, run `pnpm exec next build`. TypeScript will tell you if a field is missing.

## Add a project

Edit `content/projects.ts` and append an object to `projects`:

```ts
{
  slug: "my-project",              // URL: /projects/my-project/
  name: "my-project",
  command: "mycli",                // optional, shown in mono
  year: "2027",
  summary: "One or two sentences.",
  short: "One line for tables and search.",
  areas: ["Backend"],
  visibility: "public",            // or "private": no links are shown
  details: ["How it works, one paragraph per item."],
  metrics: [{ value: "42 ms", label: "to do the thing", source: "my-project · README.md" }],
  stack: ["Go", "PostgreSQL"],
  links: [{ label: "GitHub", href: "https://github.com/rish-kun/my-project" }],
}
```

Optional flags: `flagship` (one of the two I point people at first), `pinned` (listed in the sidebar), `featured` (shown in "Selected work" on Home), `research` (slugs of related research entries).

That one object is enough. The project gets an entry on `/projects/`, its own page at `/projects/my-project/` (summary, `details` as "How it works", a sourced "Numbers" table, stack, links, related research, previous and next), a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number (a number opens on its own row of the table).

On `/projects/` a flagship is a pinned card with its `flow`, its three `metrics` and its stack; every other project is one entry with `short` and its first metric. The area filter and its counts are built from `areas`.

Two things on the index and the page are read from other content, never typed in here:

- **The month tag** (`2026.11`, `2026.06 – 2026.07`). It comes from the row in `content/now.ts` → `log` that has `project: "my-project"` and a `dated` source, or from the résumé dates of the role named by `role` in `extras.ts`. With neither, the tag is the project's `year`.
- **"In progress"** (the amber badge and the lit node). A project gets it when the "Building" row in `content/now.ts` → `standing` names it. Take the name out of that sentence and the badge goes.

To make the page richer, there are two optional files in `components/projects/`:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede, the third cell of the properties strip (`context`), a sourced month range (`when`), the `role` in `content/experience.ts` whose résumé dates the project carries, the one-line `flow` shown on the index, more sourced `numbers`, and a `stack` table that replaces the tags. Use `noNumbers` to say why a project has no numbers.
- **`extras.ts` → `decision`** (flagships): the record the page opens with. `constraint`, `choice` and `evidence` are one or two sentences each, and `links` say where the evidence can be checked. A number the evidence sentence states (written the same way as in `metrics` or `numbers`, e.g. "10.9 ms") becomes a receipt where it stands. If the sentence states none, the project's first metric is printed under it. A project without a `decision` opens with its first metric instead.
- **`bodies/`**: export `Overview` and `How` components for the project and register them in `bodies/index.ts`. They replace the summary and `details` on the page. `parts.tsx` has the building blocks (`Steps`, `Parts`, `Figure`, `Node`, `Join`, `Code`); the two flagship files show how the diagrams are built from them. A `Figure` prints its `label` in the title bar and numbers itself.

A private project needs nothing extra: with `visibility: "private"` and an empty `links`, the index and the page show a Private badge and no link anywhere.

Share images are drawn by `lib/og.tsx` in the dark palette. It repeats the dark colour tokens from `app/globals.css` as constants, so change both together.

## Add a research entry

1. Create `content/research/<slug>/meta.ts`:

   ```ts
   import type { ResearchEntry } from "../schema";

   const entry: ResearchEntry = {
     slug: "my-study",
     title: "A study of something",
     type: "study",                 // study | paper | notes | experiment
     status: "in-progress",         // in-progress | working-notes | published | archived
     year: 2027,
     // date: "2027-03-14",         // only when the date is real
     abstract: "Two or three sentences.",
     tags: ["evals"],
     links: [],
     project: "my-project",         // optional, a slug from content/projects.ts
     sections: [{ id: "method", title: "Method" }],  // H2s, for ⌘K and "On this page"
   };

   export default entry;
   ```

2. Import it in `content/research/index.ts` and add it to the `all` array.

3. Write the text in `content/research/<slug>/body.tsx`, using only the components in `components/research`, and register it in `content/research/bodies.tsx`. The smallest body:

   ```tsx
   import { Article, Notes, Sources, sectionHeadings } from "@/components/research";
   import meta from "./meta";

   const S = sectionHeadings(meta);   // <S id="method" /> renders the H2 from meta.sections

   export default function Body() {
     return (
       <Article>
         <S id="method" />
         <p>Plain paragraphs, lists and <code>code</code> work as they are.</p>
         <Notes items={[]} />
         <Sources items={[{ title: "my-project · README.md", href: "https://github.com/..." }]} />
       </Article>
     );
   }
   ```

   The build fails if a body uses a section id that is not in `meta.ts`, or if an entry has no registered body, so the page, "On this page" and ⌘K cannot drift apart.

What the kit gives you:

| Component | Use |
|---|---|
| `sectionHeadings(meta)` → `<S id>` | H2 with an anchor. The title comes from `meta.sections`. |
| `H3` | Sub-heading with an anchor. |
| `Figure` + `Panel` | A numbered figure (`kind="Figure"`) or table (`kind="Table"`) with a caption. Wrap charts and diagrams in `Panel`; put a `Table` from `@/components/ui` straight inside. |
| `Code` | Code block with a label and Copy. With `shell`, `$ ` lines are commands and `#` lines are comments; Copy takes the commands. |
| `NoteRef` + `Notes` | A numbered note that opens beside the text (hover, focus or tap; Escape closes it and keeps focus) and is listed again at the end. Keep the notes in one array and use it for both. |
| `Cite` + `Sources` | `[1]` in the text, pointing at the numbered source list. A source without `href` is listed as private. |
| `Fact`, `Note` (from `@/components/ui`) | A number that prints its source in the status bar; an accent-ruled aside. |
| `Checks` | A result as a list of checks: one row per thing measured, each value marked against the bar. Compute the pass flags and the count from the entry's data; don't type them. |
| `StackBar`, `GateBars`, `SweepCharts` | Charts in HTML, CSS and SVG: parts of a whole, bars against a bar to clear, and lines across a sweep. |
| `Flow`, `Box` | A row of numbered steps; nested process and sandbox boxes. |
| `DataDetails` | "Show the numbers" under a chart. |

A table with three columns can take `stack` and reads as a list on phones. Wider tables scroll sideways there, and their caption says so.

Optional extras for an entry:

- `export const properties` from `body.tsx`: up to four label/value cells shown under the title.
- `export function Lead` from `body.tsx`: the result in one block (usually a `<Checks>`), shown under the abstract before the text starts. Leave it out when there is no result to state.
- `export const jump` from `body.tsx`: one or two section ids from `meta.ts`, linked under the abstract (“Results”, “Reproduce it”). The build fails on an id that is not a section.
- Register `Lead` and `jump` next to `Body` in `content/research/bodies.tsx`.
- `data.ts`: the numbers behind the entry's tables and charts, each with a comment saying which file in the source repository it was copied from.
- `content/research/numbers.ts`: results worth finding by value in ⌘K. Add a list under the entry's slug; each needs the id of the section it appears in, and a source. Give it a `target` (`"table-2"`, `"figure-1"`) and ⌘K lands on that table or figure. The first three also appear on the Research index and in the entry's right rail.

The index shows an entry's year, or its month as `2027.03` once `date` is set. The words used for types and statuses are explained on the Research page from `content/research/labels.ts`.

How the index grows: one or two entries are plain rows. From six entries a filter by type appears. Once entries span more than one year they are grouped under year headings. With zero entries the Research page shows one line of text, the Home section is left out, and the sidebar group collapses to a single link.

## Add a role

Edit `content/experience.ts` and append to `experience`. `start` and `end` are `"YYYY-MM"` (`end` can be `"present"`). Set `snapshot: true` to show the role in the short table on Home. `numbers` makes figures from the role findable in ⌘K.

## Update the changelog

The changelog on Home and on `/changelog/` is assembled by `lib/changelog.ts` from files you already keep: `content/now.ts`, `content/research/`, `content/experience.ts` and the commit data. You only ever edit `content/now.ts`.

`standing` is what I'm doing at the moment (the "In progress" group); `log` is the dated record below it ("Shipped"). A row is `when`, `lead` (the bold opening words) and `rest`, plus these optional fields:

| Field | What it does |
|---|---|
| `kind` | `"project"` (default), `"research"` or `"role"`. Prints `+ project`, `~ research` or `@ role` and picks the node shape. |
| `month` | `"YYYY-MM"`. Prints the tag (`2026.11`) and sorts the row. Only set it when a source backs the month. |
| `since` | `"YYYY-MM"`. With `month` it prints a range (`2026.06 – 2026.07`); alone it means "still running" (`2026.05 →`). |
| `dated` | `"resume"` or `"timeline"`: what backs the month. Required with `month` or `since`; the build fails without it. |
| `theme` | A group label from `timeline.json`. Its commit count for `month` is read from the data and printed with its source. If the sentence already states that count, the count in the sentence becomes the receipt. |
| `project` | A slug from `content/projects.ts`. Up to two of its sourced metrics are printed under the row. |
| `role` | An id from `content/experience.ts`. Its numbers are printed under the row. |
| `home` | `false` keeps the row off Home; it still shows on `/changelog/`. |

A row with no `month` and no `since` is tagged `now`, unless its `when` label carries years of its own ("2024 – 2028"). Research entries appear in the stream on their own, tagged with their year (or their real `date`, if `meta.ts` has one), under "In progress" while their status is in progress or working notes. A role in `content/experience.ts` that no row points at with `role` is added too, on `/changelog/` only.

## Skills, education, contact

- `content/about.ts`: skills by area, education, and the "outside tech" list.
- `content/site.ts`: name, positioning line, email, GitHub, LinkedIn, resume path, and the "Built for" strip. It also holds `availability`, which is `null` on purpose: set it to a short line only once you want the site to say you are open to roles.

## Commit data

`lib/timeline.ts` fetches `timeline.json` from the profile repo at build time and falls back to `content/timeline.json`. To refresh the fallback, copy the latest file over it.

## Search (⌘K)

The index is built from the content files by `lib/search/` and written to `/search-index.json`. New projects, research entries, roles and metrics are indexed with no extra work. To index something else, return `SearchItem`s for it from a file in `lib/search/sources/`.

## Replace the resume or photo

- Résumé: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).
