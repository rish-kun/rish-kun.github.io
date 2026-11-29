# Adding content

Everything on the site is read from typed files in `content/`. Adding a project, a research entry or a role is a one-file change; the sidebar, Home, the index pages and ⌘K search pick it up at the next build.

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

A `featured` or `flagship` project should also have `benefit`: one plain sentence on what it does for the people using it. Home and `/projects/` show that line on the project's row, with its first sourced number under it (the two flagships show three on `/projects/`).

Both pages list projects with `ProjectIndex` (`components/projects/`): a compact row per project and, on a wide window with a mouse or trackpad, a preview beside the list that follows the row under the pointer or the keyboard. The preview shows the cover, the `headline` from `extras.ts`, the `flow` when there is one, and when, areas and context. On `/projects/` the rows are in three groups: Flagships (`flagship`), Campus systems (the slugs in `CAMPUS` at the top of `app/projects/page.tsx`), and More work (everything else, so a new project lands there with no extra work).

That one object is enough. The project gets a row on `/projects/`, its own page at `/projects/my-project/` (summary, `details` as "How it works", a sourced "Numbers" table, stack, links, related research, previous and next), a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number.

To make the page richer, there are two optional files in `components/projects/`:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede, the third cell of the properties strip (`context`), a sourced month range (`when`), the one-line `flow` shown in the index's preview, more sourced `numbers`, and a `stack` table that replaces the tags. Use `noNumbers` to say why a project has no numbers. A flagship can also have a `decision` record (constraint, choice, evidence, and links to where the evidence can be checked); it is shown under the title, and every line of it has to be backed by the page or by one of those links.
- **`bodies/`**: export `Overview` and `How` components for the project and register them in `bodies/index.ts`. They replace the summary and `details` on the page. `parts.tsx` has the building blocks (`Steps`, `Parts`, `Figure`, `Node`, `Join`, `Code`); the two flagship files show how the diagrams are built from them.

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
       <Article slug={meta.slug}>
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
| `Fact`, `Note` (from `@/components/ui`) | A number that opens its source on hover, focus or tap (public sources are linked; see `lib/sources.ts`); an aside titled in the entry's hue. |
| `StackBar`, `GateBars`, `SweepCharts` | Charts in HTML, CSS and SVG: parts of a whole, bars against a bar to clear, and lines across a sweep. |
| `Flow`, `Box` | A row of numbered steps ending in a fork to its outcomes; nested process and sandbox boxes. |
| `DataDetails` | "Show the numbers" under a chart. |

Three more optional files sit next to an entry:

- `export const properties` from `body.tsx`: up to four label/value cells shown under the title.
- `data.ts`: the numbers behind the entry's tables and charts, each with a comment saying which file in the source repository it was copied from.
- `content/research/numbers.ts`: results worth finding by value in ⌘K. Add a list under the entry's slug; each needs the id of the section it appears in, and a source. Add `target` (for example `"table-2"`) and search lands on that table or figure instead of the section heading.
- `jump` in `meta.ts`: up to two section ids that are linked beside the abstract (for example `["results", "reproduce"]`).

The words used for types and statuses are explained on the Research page from `content/research/labels.ts`.

How the index grows: every entry is a card with its cover, two across (an odd one out takes the full row) and one per row on phones (its look, icon and hue, is one line in `lib/kit/looks.ts`; without one it gets a grey fallback). From six entries a filter by type appears. Once entries span more than one year they are grouped under year headings. With zero entries the Research page shows one line of text, the Home section is left out, and the sidebar group collapses to a single link.

## Add a role

Edit `content/experience.ts` and append to `experience`. `start` and `end` are `"YYYY-MM"` (`end` can be `"present"`). Set `snapshot: true` to show the role in the short table on Home. `numbers` makes figures from the role findable in ⌘K.

## Update "Now"

Edit `content/now.ts`. `standing` is what I'm doing at the moment (Home and the top of `/now/`); `log` is the dated record below it. Use "Now" or "Ongoing" as the label when there is no sourced month. Give `live: true` to one row only.

## Skills, education, contact

- `content/about.ts`: skills by area, education (shown as the first rows of "Journey" on `/about/`), the "outside tech" list, and the `colophon` lines. A colophon line has to be something a reader can check in this repository.
- `app/about/page.tsx` holds the three "How I work" rules, the "On campus" story and the later rows of "Journey". Every number in the story is a `Fact` with its source; add a row to Journey only with a sourced date.
- `content/site.ts`: name, positioning line, email, GitHub, LinkedIn, resume path, and the "Built for" strip. It also holds `availability`, which is `null` on purpose: set it to a short line only once you want the site to say you are open to roles.

## Commit data

`lib/timeline.ts` fetches `timeline.json` from the profile repo at build time and falls back to `content/timeline.json`. To refresh the fallback, copy the latest file over it.

## Search (⌘K)

The index is built from the content files by `lib/search/` and written to `/search-index.json`. New projects, research entries, roles and metrics are indexed with no extra work. To index something else, return `SearchItem`s for it from a file in `lib/search/sources/`.

## Replace the resume or photo

- Resume: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).
