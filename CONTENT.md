# Adding content

Everything on the site is read from typed files in `content/`. Adding a project, a research entry or a role is a one-file change; the sidebar, Home's work map, the index pages and ⌘K search pick it up at the next build.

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

A `flagship` project should also have `benefit`: one plain sentence on what it does for the people using it. Its card at the top of `/projects/` shows that line; every other card shows `short`. A card lists up to three of the project's `metrics` as receipts.

That one object is enough. The project gets a card on `/projects/` and a row under "By area", a box on Home's work map, its own page at `/projects/my-project/` (summary, `details` as "How it works", a sourced "Numbers" table, stack, links, related research, previous and next), a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number.

How it looks is set in two more places, both optional. Without them the project gets a grey tile with the default glyph and a plain cover.

- **`lib/kit/looks.ts`**: one line in `projectLook` gives the project its icon and its hue (used on its card, its page, the sidebar, the map and its share image).
- **`components/kit/covers/ProjectCover.tsx`**: the drawing on its card and at the top of its page. Add a drawing to `DRAWINGS` and one line to `coverCaption` (what the drawing shows, for screen readers). A cover is a schematic of what the project does: no numbers, and nothing the page text doesn't say.

To make the page richer, there are two optional files in `components/projects/`:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede, the third cell of the properties strip (`context`), a sourced month range (`when`), the one-line `flow` (the project's ⌘K subtitle), more sourced `numbers`, and a `stack` table that replaces the tags. Use `noNumbers` to say why a project has no numbers. A flagship can also have a `decision` record (constraint, choice, evidence, and links to where the evidence can be checked); it is shown under the title, and every line of it has to be backed by the page or by one of those links.
- **`bodies/`**: export `Overview` and `How` components for the project and register them in `bodies/index.ts`. They replace the summary and `details` on the page; a section with no component is left out, heading and all. `parts.tsx` has the building blocks (`Steps`, `Step`, `Parts`, `Code`).

Every project page leads with a drawing on a sheet (`components/projects/figures.tsx`): its cover, or, for a flagship, its system diagram as Fig. 1. The two diagrams are `TrackerFlow` and `CachePipeline` in `components/kit/diagrams/`, and their words live in `lib/kit/flagships.ts`; keep those in step with the page text.

A private project needs nothing extra: with `visibility: "private"` and an empty `links`, the page shows a Private badge and no link anywhere.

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
| `Figure` | A numbered figure (`kind="Figure"`) or table (`kind="Table"`) on a sheet, with a one-line `caption` under it and an optional `note` printed on the sheet (conditions, or how a mark is used). Put the chart, diagram or `Table` from `@/components/ui` straight inside. Body figures count from 2 when the entry has a `lead`. |
| `Code` | Code block with a label and Copy. With `shell`, `$ ` lines are commands and `#` lines are comments; Copy takes the commands. |
| `NoteRef` + `Notes` | A numbered note that opens beside the text (hover, focus or tap) and is listed again at the end. Keep the notes in one array and use it for both. |
| `Cite` + `Sources` | `[1]` in the text, pointing at the numbered source list. A source without `href` is listed as private. |
| `Fact`, `Note` (from `@/components/ui`) | A number that opens its source on hover, focus or tap (public sources are linked; see `lib/sources.ts`); an accent-ruled aside. |
| `StackBar`, `GateBars`, `SweepCharts` | Charts in HTML, CSS and SVG: parts of a whole, bars against a bar to clear, and lines across a sweep. |
| `Flow`, `Box` | A row of numbered steps; nested process and sandbox boxes. |
| `DataDetails` | "Show the numbers" under a chart. |

More optional parts sit next to an entry:

- `export const properties` from `body.tsx`: up to four label/value cells shown under the title.
- `export const lead` from `body.tsx`: `{ caption }` for the figure the entry leads with (Fig. 1), which is its cover drawing from `components/kit/covers/ResearchCovers.tsx`. Add `figure` to lead with a fuller drawing of the same thing instead (the notes on the agent harness do: the cover is the loop as pills, Fig. 1 is the loop with what each step does), so the page shows it once. Register `lead` in `bodies.tsx`. Without it the entry has no lead figure.
- `data.ts`: the numbers behind the entry's tables and charts, each with a comment saying which file in the source repository it was copied from.
- `content/research/numbers.ts`: results worth finding by value in ⌘K. Add a list under the entry's slug; each needs the id of the section it appears in, and a source. Add `target` (for example `"table-2"`) and search lands on that table or figure instead of the section heading.
- `jump` in `meta.ts`: up to two section ids that are linked beside the abstract (for example `["results", "reproduce"]`).

The words shown for types and statuses are `typeLabel` and `statusLabel` in `content/research/schema.ts`. The site prints the label and nothing more; the one-line meanings in `content/research/labels.ts` are kept for reference and are not rendered.

How it looks: one line in `researchLook` (`lib/kit/looks.ts`) gives the entry its icon and hue, and `ResearchCover` in `components/kit/covers/ResearchCovers.tsx` picks its cover drawing by slug (an entry without one gets a plain cover with its icon). A cover is drawn from the entry's own data or design, never from a number that isn't in the entry. The entry's box on Home's work map shows one line from `RESEARCH_LINE` in `lib/blueprint/map.ts`: the abstract cut down, with no new facts. With `project` set, the map draws a wire between the entry and that project.

How the index grows: every entry is a card under its cover, two across. From six entries a filter by type appears. Once entries span more than one year they are grouped under year headings. With zero entries the Research page shows one line of text, the Home section is left out, and the sidebar group collapses to a single link.

## Add a role

Edit `content/experience.ts` and append to `experience`. `start` and `end` are `"YYYY-MM"` (`end` can be `"present"`). Set `snapshot: true` to show the role in the short table on Home. `numbers` makes figures from the role findable in ⌘K. The role also gets a box on Home's work map and a bar on the About timeline.

A wire from a role to a project it produced is the one link on the map that is typed by hand: `ROLE_BUILT` in `lib/blueprint/map.ts`. The build fails unless the role's dates and organisation equal the project page's `when` and "Built for" in `components/projects/extras.ts`, so change those together.

## Update "Now"

Edit `content/now.ts`. `standing` is what I'm doing at the moment (the top of `/now/`); `log` is the dated record below it. Use "Now" or "Ongoing" as the label when there is no sourced month. Give `live: true` to one row only.

"Building now" is never set by hand: a project carries it (the green dot on the map, the chip on its card and page) when the `standing` row labelled "Building" names it.

## Skills, education, contact

- `content/about.ts`: skills by area, education, and the "outside tech" list.
- `content/site.ts`: name, positioning line, email, GitHub, LinkedIn and resume path. It also holds `availability`, the short line under the buttons on Home ("Open to internships."); set it to `null` to say nothing.

## Commit data

`lib/timeline.ts` fetches `timeline.json` from the profile repo at build time and falls back to `content/timeline.json`. To refresh the fallback, copy the latest file over it.

## Search (⌘K)

The index is built from the content files by `lib/search/` and written to `/search-index.json`. New projects, research entries, roles and metrics are indexed with no extra work. To index something else, return `SearchItem`s for it from a file in `lib/search/sources/`.

## Replace the resume or photo

- Resume: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).
