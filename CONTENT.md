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

That one object is enough. The project gets a card, a table row and a board card on `/projects/` (and shows up under the area and public-source filters), its own page at `/projects/my-project/`, a share image at `/projects/my-project/og.png`, a line in the sitemap, rows on `/numbers/`, and entries in ⌘K for the project, its "How it works" section and each number.

The page is built in this order: cover, icon, headline and lede, the links (or a note that the work is private), the properties block, "What it is", "How it works" (`details`, one paragraph each), the Numbers table, related research, "Mentioned in", and previous and next. The properties are Status (only "Building now", and only when the `Building` row of `content/now.ts` names the project), Area, Year, Stack, Source, Research and up to three of its numbers.

To make the page richer, there are three optional places:

- **`components/projects/extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede that says what the problem was and what I built, one more properties row (`context`, e.g. "Runs as" or "Built for"), a sourced month range (`when`), the one-line `flow` that ⌘K shows, more sourced `numbers`, and a `stack` table (one row per layer) that adds a "Stack" section. Use `noNumbers` to say why a project has no numbers, and `noStack` when its `stack` names no technology.
- **`decision` in the same entry** (the two flagships have one): three short lines, the constraint, the choice and what the evidence showed, plus links to where each can be checked. It sits under the links, before the properties, and gets its own ⌘K entry. Every line must be backed by the page or by one of its links.
- **`components/projects/bodies/`**: export `Overview` and `How` components for the project and register them in `bodies/index.ts`. They replace the summary and `details` on the page. `parts.tsx` has the building blocks (`Steps`, `Parts`, `Figure`, `Node`, `Join`, `Code`); the two flagship files show how the diagrams are built from them. Numbered boxes and steps take the project's hue on their own. A short lookup table gets `<Table stack>` and a `data-label` on each cell; a table that compares things stays scrollable and is followed by a sentence with the result.

The cover is a drawing in `components/covers/ProjectCover.tsx`: write a component that returns SVG for a 720×180 canvas, register it in `DRAWINGS`, and add a line to `coverCaption` saying what it shows. Keep the subject inside x 150–570 and y 46–146: a gallery card crops the sides, a page cover crops the top and bottom, and the caption sits over the top right. A drawing is a schematic and never shows a number. Without one the project gets its icon on a dotted field.

A private project needs nothing extra: with `visibility: "private"` the page, the cards and the share image show a Private chip and no link anywhere, even if `links` is not empty.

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

4. Optional: give the entry its icon and hue with one line in `researchLook` in `content/wiki.ts`. Without it the entry gets the note icon in grey.

The entry page is a wiki page, and everything around the text is built for you:

- **Properties.** Type, Status, Year (or the date, when `meta.ts` has a real one), Project and Topics come from `meta.ts`. The type and status chips take their colours from `typeHue` and `statusLook` in `content/wiki.ts`; don't type a status anywhere else.
- **"Mentioned in"** lists every page that links to the entry, with the sentence that does it. It is generated from the link index (`lib/links.ts`), which reads `body.tsx`: keep a link to another page inside a `<p>`, with a literal path or `projectHref("…")`.
- **The index** (`/research/`) is a database with a list view and a table view. Its properties, its counts and its cover (one sheet per entry, one line per section) are computed from the entries. Entries are grouped by year once they span more than one.

What the kit gives you:

| Component | Use |
|---|---|
| `sectionHeadings(meta)` → `<S id>` | H2 with an anchor. The title comes from `meta.sections`. |
| `H3` | Sub-heading with an anchor. |
| `Figure` + `Panel` | A numbered figure (`kind="Figure"`) or table (`kind="Table"`) with a caption. Wrap charts and diagrams in `Panel`; put a `Table` from `@/components/ui` straight inside. |
| `Code` | Code block with a label and Copy. With `shell`, `$ ` lines are commands and `#` lines are comments; Copy takes the commands. |
| `NoteRef` + `Notes` | A numbered note that opens in a card beside the text (tap, click, hover, Enter or Space; Escape closes it and focus stays) and is listed again at the end. Keep the notes in one array and use it for both. |
| `Cite` + `Sources` | `[1]` in the text, pointing at the numbered source list. A source without `href` is listed as private. |
| `Fact`, `Note`, `Table` (from `@/components/ui`) | A receipt: a number that opens its source. A callout. A table: give a short lookup `stack` and a `data-label` on each cell so it stacks on phones; leave a table that compares things scrollable and follow it with one sentence that states the result. |
| `StackBar`, `GateBars`, `SweepCharts` | Charts in HTML, CSS and SVG: parts of a whole, bars against a bar to clear, and lines across a sweep. Inside an entry `var(--c2)` and `var(--c3)` are the entry's own hue; use them for what was measured and ink for what it is judged against. |
| `Flow`, `Box` | A row of numbered steps; nested process and sandbox boxes. |
| `DataDetails` | "Show the numbers" under a chart. |

More optional files sit next to an entry. The first three are registered in `content/research/bodies.tsx`:

- `export const properties` from `body.tsx`: extra rows for the properties block (`label`, `value`, `icon`), shown after Project. Only facts the entry's sources state.
- `cover.tsx`: the band at the top of the page, drawn from the entry's own data with a component from `components/research/Covers.tsx` (`SweepCover` for a threshold sweep, `LoopCover` for a row of steps ending in a decision). Its caption says what it shows and links to the figure with the axes. Without one the entry gets its icon on a dotted field in its hue.
- `jump`: up to two section ids from `meta.ts`, shown as buttons beside the abstract ("Results", "Reproduce it").
- `data.ts`: the numbers behind the entry's tables, charts and cover, each with a comment saying which file in the source repository it was copied from.
- `content/research/numbers.ts`: results worth finding by value in ⌘K; each is also a row on `/numbers/`. Add a list under the entry's slug; each needs the id of the section it appears in, a source, and optionally `target`, the id of the table or figure that shows it (`"table-2"`), which is where ⌘K lands.

The words used for types and statuses are explained on the Research page from `content/research/labels.ts`.

How the index grows: one or two entries are plain rows. From six entries a filter by type appears. Once entries span more than one year they are grouped under year headings. With zero entries the Research page shows one line of text, the Home section is left out, and the sidebar group collapses to a single link.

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

## Replace the resume or photo

- Resume: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).

## How a page looks in the wiki

The site is laid out as a wiki: every page has an icon, most have a cover, and projects, research and numbers are databases with views. None of that needs data beyond what is already in `content/`, with one optional file.

- **Icon and hue: `content/wiki.ts`.** Add a line under the slug in `projectLook` or `researchLook` (`{ icon: "p-bars", hue: "clay" }`). Icons are drawn in `components/ui/Icon.tsx`; add a key there for a new glyph. Hues are `grey`, `clay`, `amber`, `green`, `teal`, `blue`, `violet`, `rose`. Without a line, a project gets the file icon in grey.
- **Chip colours mean something.** `areaHue`, `typeHue` and `statusLook` in the same file fix the colour of each area, research type and status. Don't use a hue for decoration.
- **"Building now" is computed.** A project shows the chip only when the `Building` row in `content/now.ts` names it. To change it, edit that row. There is no status field to keep in step.
- **Covers are drawn from the page's own material.** Home is `timeline.json`, Now is the same data by workstream, About is the role dates in `content/experience.ts`, Numbers is one mark per row. Project drawings live in `components/covers/ProjectCover.tsx`; a project without one gets its icon on a dotted field.

## Numbers and receipts

Every sourced number becomes a row on `/numbers/` and a receipt wherever it is shown. Nothing is entered twice:

- A project's numbers are its `metrics` plus `numbers` in `components/projects/extras.ts`.
- A research entry's numbers are in `content/research/numbers.ts`.
- A role's numbers are `numbers` in `content/experience.ts`. They have no `source` field, so `lib/numbers.ts` names the resume section for each role (`ROLE_SOURCE`). Add a line there for a new role, or its numbers stay off `/numbers/`.

In prose, wrap a figure in `<Fact source="repo · path, “Section”">…</Fact>`. If the part before the `·` is a public repository of mine, `Resume` or `timeline.json`, the receipt links to it (`lib/sources.ts`).

## Links between pages

"Mentioned in" at the foot of a page is generated at build time by `lib/links.ts`. It reads the `link` of each row in `content/now.ts`, the `research` and `project` relations, and every paragraph that links to another page in `app/page.tsx`, `app/about/page.tsx`, `app/now/page.tsx`, `components/projects/bodies/*.tsx` and `content/research/*/body.tsx`. To be picked up, a link has to sit inside a `<p>` and use a literal path (`href="/projects/hushnote/"`) or `projectHref("slug")` / `researchHref("slug")`. `<TextLink>` to a project or a research entry shows that page's icon automatically.
