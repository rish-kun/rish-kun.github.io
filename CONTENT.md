# Adding content

Everything on the site is read from typed files in `content/`. Adding a project, a research entry or a role is a one-file change; the sidebar, Home, the index pages and ⌘K search pick it up at the next build. How a thing looks (its glyph, hue and cover drawing) lives apart from the facts, in `lib/kit/looks.ts` and `components/kit/covers/`.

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

A `flagship` project should also have `benefit`: one plain sentence on what it does for the people using it. The flagship cards on `/projects/` use that line; every other card uses `short`. (`proof` is still in the type but nothing renders it.)

That one object is enough. The project gets:

- a card on `/projects/`: under "Flagships" with three numbers if it is a flagship, otherwise under "More work" with its first number, and a link under each of its areas in "By area";
- a card in "Selected work" on Home if it is `featured` (the first three `metrics`, each opening its source);
- its own page at `/projects/my-project/` (summary, `details` as "How it works", a sourced "Numbers" table, stack, links, related research, previous and next), a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number.

A card's status chip is not a field: it says "Building now" when the "Building" row of `content/now.ts` names the project, and the project's `year` otherwise (`lib/kit/status.ts`). The projects that row names are also the three small cards at the top of `/now/`.

**How it looks.** Add one line to `projectLook` in `lib/kit/looks.ts` to give the project a glyph and one of the eight hues; without it the project gets the file glyph in grey. That hue tints the page's header light, the card's hover edge, the sidebar marker and the ⌘K result. To give it a cover drawing, add one to `DRAWINGS` (and a line to `coverCaption`) in `components/kit/covers/ProjectCover.tsx`; without one the cover is the glyph on a dotted band.

To make the page richer, there are two optional files in `components/projects/`:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede, a sourced month range (`when`), the fact shown beside it (`context`, for example "Built for"; both sit in the right rail, and in a strip under the header on narrow screens), the `flow` used as the project's ⌘K subtitle, more sourced `numbers`, and a `stack` table that replaces the tags. Use `noNumbers` to say why a project has no numbers, and `without: ["stack"]` or `["how"]` to leave a section out. A flagship can also have a `decision` record (constraint, choice, evidence, and links to where the evidence can be checked); it is shown under the title in place of the cover, and every line of it has to be backed by the page or by one of those links.
- **`bodies/`**: export `Overview` and `How` components for the project and register them in `bodies/index.ts`. They replace the summary and `details` on the page; leave `Overview` out and the page has no "What it is". `parts.tsx` has the building blocks (`Steps` and `Step`, `Parts`, `Figure`, `Code`). The two flagship diagrams are kit components (`TrackerFlow` and `CachePipeline` in `components/kit/diagrams/`); their words are data in `lib/kit/flagships.ts`, and a new diagram can be built from `DiagramFigure`, `DiagramNode` and `DiagramJoin`.

A private project needs nothing extra: with `visibility: "private"` and an empty `links`, its cards and page show a Private chip and no link anywhere.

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
| `NoteRef` + `Notes` | A numbered note that opens beside the text (hover, focus or tap) and is listed again at the end. Keep the notes in one array and use it for both. |
| `Cite` + `Sources` | `[1]` in the text, pointing at the numbered source list. A source without `href` is listed as private. |
| `Fact`, `Note` (from `@/components/ui`) | A number that opens its source on hover, focus or tap (public sources are linked; see `lib/sources.ts`); an accent-ruled aside. |
| `StackBar`, `GateBars`, `SweepCharts` | Charts in HTML, CSS and SVG: parts of a whole, bars against a bar to clear, and lines across a sweep. |
| `Flow`, `Box` | Steps as pills joined by arrows, with the outcomes hanging off the last one (the decision); nested outlines, solid for a process and dashed for a sandbox. |
| `DataDetails` | "Show the numbers" under a chart. |

Three more optional files sit next to an entry:

- `export const properties` from `body.tsx`: up to four label/value cells shown under the title.
- `data.ts`: the numbers behind the entry's tables and charts, each with a comment saying which file in the source repository it was copied from.
- `content/research/numbers.ts`: results worth finding by value in ⌘K. Add a list under the entry's slug; each needs the id of the section it appears in, and a source. Add `target` (for example `"table-2"`) and search lands on that table or figure instead of the section heading.
- `jump` in `meta.ts`: up to two section ids that are linked beside the abstract (for example `["results", "reproduce"]`).

The words for types and statuses are `typeLabel` and `statusLabel` in `content/research/schema.ts`; their chip colours are `typeHue` and `statusLook` in `lib/kit/looks.ts`. (`content/research/labels.ts` holds a sentence on what each one means; nothing renders it.)

**How it looks.** Add one line to `researchLook` in `lib/kit/looks.ts` for the entry's glyph and hue. Its cover on the index is chosen in `ResearchCover` (`components/kit/covers/ResearchCovers.tsx`); an entry without a drawing gets the glyph and title on a plain band.

How the index grows: every entry is a card, two across (one per row on a phone): its cover, title and year, the abstract, its project and `jump` links, and type and status chips. From six entries a filter by type appears. Once entries span more than one year they are grouped under year headings. Home lists the three newest as rows under "Latest research". With zero entries the Research page shows one line of text, the Home section is left out, and the sidebar group collapses to a single link.

## Add a role

Edit `content/experience.ts` and append to `experience`. `start` and `end` are `"YYYY-MM"` (`end` can be `"present"`). Set `snapshot: true` to show the role in the short table on Home. `numbers` makes figures from the role findable in ⌘K.

## Update "Now"

Edit `content/now.ts`. `standing` is what I'm doing at the moment (the top of `/now/`); `log` is the dated record below it. Use "Now" or "Ongoing" as the label when there is no sourced month. Give `live: true` to one row only. The row labelled "Building" decides which projects carry the "Building now" chip, so name them there exactly as in `content/projects.ts`.

## Skills, education, contact

- `content/about.ts`: skills by area, education, and the "outside tech" list.
- `content/site.ts`: name, positioning line, the sidebar's role line (`focus`), the school line, email, GitHub, LinkedIn and resume path. It also holds `availability`, the short line beside the contact buttons on Home ("Open to internships."); set it to `null` to say nothing.

## Commit data

`lib/timeline.ts` fetches `timeline.json` from the profile repo at build time and falls back to `content/timeline.json`. To refresh the fallback, copy the latest file over it.

## Search (⌘K)

The index is built from the content files by `lib/search/` and written to `/search-index.json`. New projects, research entries, roles and metrics are indexed with no extra work. To index something else, return `SearchItem`s for it from a file in `lib/search/sources/`.

## Replace the resume or photo

- Resume: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).
