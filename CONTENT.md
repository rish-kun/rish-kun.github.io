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

That one object is enough. The project gets a row on `/projects/`, its own page at `/projects/my-project/`, a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number.

The page is two rows of `prose | exhibit`. The first holds the title, the summary as "What it is" and `details` as "How it works", with the project's sourced numbers printed as receipts in the pane. The second holds Stack, Links and related research beside a card that says when, which areas and whether the source is public. Each number has its own line, which is where a ⌘K result for it lands.

To make the page richer, there are files in `components/projects/` for that:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede, a line for the card (`context`), a sourced month range (`when`), the one-line `flow` shown on the index, more sourced `numbers`, and a `stack` table that replaces the tags. `rows` lists the page's sections in order. A section starts a new row with its own exhibits unless it has `join: true`, in which case it shares the row above. These sections are also what the sidebar lists under the project.
- **`bodies/`**: for each section id in `rows`, give its `Prose` (the words, on paper) and, if there is evidence for it, its `Pane` (one or more exhibits). Register the project in `bodies/index.ts`. The build fails if a section has no row or a row has no section. `parts.tsx` has the paper pieces (`Steps`, `Parts`, `Decision`).
- **`exhibits.tsx`**: the exhibits themselves. Reuse `NumbersExhibit` (pick which numbers to show beside a section) and `ProjectCard`, or build one from `Exhibit` and a body in `@/components/ui`. Text copied from a README goes in `sources.ts` with a comment naming the file and section. Every exhibit names its source in its footer.
- **Marks**: wrap a number in the prose with `<Mark to={numberLit(slug, n)}>` to point it at the n-th receipt, or at any exhibit line that has the same `lit` id. A step can point at a diagram node the same way: `<Step to="ct-s3">`.

A flagship (`flagship: true`) gets three more things: an `Opening` in its body (the `Decision` record under the lede: constraint, choice, evidence), a "Numbers" section listing every number with its source, and a `NumbersPane` beside it that says how to check them.

A private project needs nothing extra: with `visibility: "private"` and an empty `links`, the page shows a Private badge, the card says the repository is private, and nothing links out. Don't write an exhibit for it unless the artefact is public (the resume, `timeline.json`, a page of this site): a private repository has nothing to quote, so its numbers are the exhibit.

The 404 page is `components/not-found/NotFound.tsx`. The exported `404.html` is the same file for every unknown address, so it names no address until it has loaded in a browser.

Share images are drawn by `lib/og.tsx` at build time. It fetches Host Grotesk and JetBrains Mono from Google Fonts as TrueType; if that fails the images still build, in a default typeface.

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
     sections: [{ id: "method", title: "Method" }],  // H2s, for the sidebar and ⌘K
   };

   export default entry;
   ```

2. Import it in `content/research/index.ts` and add it to the `all` array.

3. Write the entry in `content/research/<slug>/body.tsx` and register it in `content/research/bodies.tsx`. An entry is a stack of rows like every other page: a section's text on paper, and the exhibit that backs it in the pane. The smallest body:

   ```tsx
   import type { ReactNode } from "react";
   import { ExBody, Exhibit, Fields, Mark } from "@/components/ui";
   import { Cite, entryKit, type Source } from "@/components/research";
   import meta from "./meta";

   const { Row, S } = entryKit(meta);   // headings take their titles from meta.sections

   export const notes: ReactNode[] = [];
   export const sources: Source[] = [{ title: "my-project · README.md", href: "https://github.com/..." }];

   export default function Body() {
     return (
       <Row
         id="method"
         paneLabel="the run"
         pane={
           <Exhibit title="bench" source="my-project · README.md, “Benchmarks”">
             <ExBody>
               <Fields items={[{ name: "p50", value: "42 ms", lit: "my-p50" }]} />
             </ExBody>
           </Exhibit>
         }
       >
         <p>
           Plain paragraphs, lists and <code>code</code> work as they are. The median is <Mark to="my-p50">42 ms</Mark>.
           <Cite n={1} />
         </p>
       </Row>
     );
   }
   ```

   In `bodies.tsx`, list `Body`, `notes` and `sources`. The template adds the title row, the last row (notes on paper, sources as the final exhibit) and previous / next. The build fails if a body uses a section id that is not in `meta.ts`, or if an entry has no registered body or no source, so the page, the sidebar and ⌘K cannot drift apart.

How a body is put together:

- **One `<Row id>` per section that has an exhibit.** A section without one shares the row above: put `<S id="limits" />` inside that row. A `<Row>` without an `id` continues the section above with a new exhibit.
- **Exhibits are real artefacts only**: a table from a README, a function from the repository, a report's own header, a directory listing. Copy the values into `content/research/<slug>/data.ts` with a comment naming the file they came from, build the exhibits in `content/research/<slug>/exhibits.tsx`, and give every one a `source`. Notes with no results (design notes) show design artefacts and say so; they never show output.
- **Keep an exhibit about as tall as its text.** The pane is roughly 350px wide, so wide tables become record tables (see `ResultsExhibit`), and variants of one thing (three models, four sizes) become `Tabs`.
- **A marked number points at its line.** `<Mark to="id">` in the text and `lit: "id"` (or `{...lit("id")}`) on the line light each other. Prefix the ids per entry; they are global to the page.

What the kit gives you (`@/components/research`):

| Component | Use |
|---|---|
| `entryKit(meta)` → `Row`, `S` | A row with its H2, and a second H2 inside a row. |
| `Caption` | The caption of a numbered exhibit, set in the text beside it ("Table 2. …"). Put the same label in the exhibit's `note`. |
| `NoteRef` | A numbered side note. Hover shows it, a tap pins it, Escape closes it. Keep the notes in one exported array and read from it. |
| `Cite` | `[1]` in the text. It lights source 1 in the last exhibit. A source without `href` is listed as private. |
| `Figure` | A numbered table or figure that belongs in the text itself: an example, not evidence. Use `Table stack` inside so it stacks on phones. |
| `Code` | Commands the reader is meant to run, with Copy. With `shell`, `$ ` lines are commands and `#` lines are comments; Copy takes the commands. |
| `H3` | Sub-heading with an anchor. |
| `CountBars`, `GateTrack`, `SweepChart`, `Miss` | Chart parts for the pane: counts on one scale, a value against a bar it has to clear, two lines across a sweep, a failing value. |
| `Steps`, `Box` | A numbered loop with its outcomes; nested process and sandbox boxes. |
| `Listing`, `Quote` | A directory as the repository lists it; a sentence quoted word for word. |
| `Mark`, `Fact`, `Note` (from `@/components/ui`) | A number that points at its exhibit line; a number with its source in a note (when there is no line); a ruled aside. |

Optional exports from `body.tsx`, registered in `bodies.tsx`:

- `properties`: up to four label/value lines for the card beside the title.
- `card`: `{ source }` or `{ footnote }` printed under that card (where the facts come from, or why there is no link).
- `intro`: something to read before the first section, shown under the abstract.
- `jump`: ids of sections that get a link beside the abstract.

Two more files:

- `content/research/leads.tsx`: the one exhibit shown beside the entry on the research index (its headline result, or for notes its central design artefact).
- `content/research/numbers.ts`: results worth finding by value in ⌘K. Each needs the id of the section it appears in and a source. Add `lit` (the id of its line in an exhibit) and ⌘K lands on that line and lights it.

The words used for types and statuses are explained on the Research page from `content/research/labels.ts`.

How the index grows: every entry is a row with its lead exhibit. From six entries a filter by type appears. Once entries span more than one year, each year gets a heading. With zero entries the Research page says so in one line, the Home section is left out, and the sidebar group collapses to a single link.

## Add a role

Edit `content/experience.ts` and append to `experience`. `start` and `end` are `"YYYY-MM"` (`end` can be `"present"`). Set `snapshot: true` to show the role in the short table on Home. `numbers` makes figures from the role findable in ⌘K.

## Update "Now"

Edit `content/now.ts`. `standing` is what I'm doing at the moment (Home and the top of `/now/`); `log` is the dated record below it. Use "Now" or "Ongoing" as the label when there is no sourced month. Give `live: true` to one row only.

## Skills, education, contact

- `content/about.ts`: skills by area, education, and the "outside tech" list.
- `content/site.ts`: name, positioning line, email, GitHub, LinkedIn, resume path, and the "Built for" strip. It also holds `availability`, which is `null` on purpose: set it to a short line only once you want the site to say you are open to roles.

## Commit data

`lib/timeline.ts` fetches `timeline.json` from the profile repo at build time and falls back to `content/timeline.json`. To refresh the fallback, copy the latest file over it.

## Search (⌘K)

The index is built from the content files by `lib/search/` and written to `/search-index.json`. New projects, research entries, roles and metrics are indexed with no extra work. To index something else, return `SearchItem`s for it from a file in `lib/search/sources/`.

## Evidence: exhibits, marks and receipts

Every page is a stack of rows. The left side is what I say; the right side (the pane) shows what backs it, as an exhibit with its source printed underneath.

- **An exhibit must be a real artefact**: a file, a command's output, a schema, a table from a README, numbers from `timeline.json` or the resume. If it is copied from a public source and has no home yet, put it in `content/exhibits.ts` with a comment naming the file and section it came from. Don't write sample data.
- **Build one** from `Exhibit` and a body (`Code`, `Fields`, `Receipts`, `Bars`, a `.ptbl` table, `Tabs` for real variants) in `@/components/ui`. Always pass `source`.
- **Point a number at its line** with `<Mark to="some-id">~10.9 ms</Mark>` in the prose and `lit: "some-id"` on the matching line of the exhibit. The two light each other up, and the link works without script.
- **A number with no exhibit line** uses `<Fact source="repo · file, “Section”">190</Fact>`, which shows the source on hover or tap.
- **Sections in the sidebar**: a page's H2s are listed under it in the sidebar from `lib/sections/` (`site.ts` for Home, Now and About; research entries come from `sections` in their `meta.ts`). Add or rename a section there and use the same id on the heading.

## Replace the resume or photo

- Resume: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).
