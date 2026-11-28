# Adding content

Everything on the site is read from typed files in `content/`. Adding a project, a research entry or a role is a one-file change; the contents sidebar, Home, the index pages, the section numbers and ⌘K search pick it up at the next build.

Two rules apply to every file:

- **Facts need a source.** A number goes on the site only if it is in a repo README, the resume, or `timeline.json`. `Metric.source` is required for that reason.
- **Dates need a source too.** If you don't have a real date, show the year or leave it out. Don't guess a month.

After any change, run `pnpm exec next build`. TypeScript will tell you if a field is missing.

## Numbers and the margin

The site is set as a numbered handbook. Nothing in `content/` carries a number: `lib/handbook.ts` derives every one from the order of the content files.

- Chapters are fixed: 0 Start here, 1 Projects, 2 Research, 3 Now, 4 About, then appendices A Glossary and B Index of numbers.
- A project's number is its position in `content/projects.ts` (the second project is 1.2). Add new projects at the end and the existing numbers stay put.
- A research entry's number goes oldest first, so a new entry takes the next number (2.3) and the old ones keep theirs. The index still lists newest first.
- Sections inside a page (1.2.3, 4.3) are numbered by the page itself, in the order the headings appear. Adding a `<SectionHeader>` or an H2 in a research body is enough.
- URLs stay slug-based. A number is an address for readers and for ⌘K (typing `1.2` goes there); it is never a link target, so renumbering breaks nothing.

Three components put things in the margin column. Below 1240px there is no margin: block notes move under the block they belong to, and a marked number or term opens its slip under the line when tapped.

| Component | Use |
|---|---|
| `Fact` | A number with its source. `<Fact source="repo · file, “section”">~10.9 ms</Fact>` in a paragraph marks the number and prints the source beside the line. |
| `Term` | `<Term id="costaan">CoSTAAn</Term>` marks a term and prints its definition from `content/glossary.ts`. Mark a term once per page, at first use. `TermNote` is the same definition as a block, for a term that sits in a table or a strip. |
| `Spread` + `MarginNote` | `<Spread margin={<MarginNote label="…">…</MarginNote>}>…</Spread>` prints a note beside the top of a block. `kind` is `note`, `src`, `def` or `spec` (label and value pairs in a `<dl>`). |

`MetricStrip` prints its sources in the margin by itself. `Wide` (or the `wide` class) lets a figure or table run across the text and the margin.

## Add a glossary term

Append to `glossary` in `content/glossary.ts`: an `id`, the `term`, a `definition`, and `from`, which says where the wording comes from. The same rule as numbers applies: a definition says only what a source says. The term then appears on `/glossary/` and in ⌘K, and `<Term id>` can use it.

Appendix B (`/numbers/`) needs nothing: `lib/numbers.ts` collects every project metric, every entry in `content/research/numbers.ts` and every role's `numbers`.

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

That one object is enough. The project takes the next number in chapter 1 (the ninth project is 1.9) and gets a contents line on `/projects/`, its own page at `/projects/my-project/` (summary, `details` as "How it works", its sourced numbers with each source in the margin, stack, links, related research, previous and next), a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number.

To make the page richer, there are two optional files in `components/projects/`:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), the `lede` (what it does; Home prints it as a figure caption), the `opening` (the page's first paragraph: the problem, then what I built), a line for the margin's spec sheet (`context`), a sourced month range (`when`), the `flow` drawn as a path on the index, more sourced `numbers`, and a `stack` table that replaces the tags. Use `noNumbers` to say why a project has no numbers. A flagship can also carry a `decision` record (constraint, choice, evidence, and links to where each can be checked); every line of it needs a source on the page or behind one of its links.
- **`bodies/`**: export `Overview` and `How` components for the project and register them in `bodies/index.ts`. They replace the summary and `details` on the page. `parts.tsx` has the building blocks: `Steps`, `Parts` and `Code` for the text, and `Figure`, `Zone`, `Node`, `Join` and `Callout` for a drawing. A `Figure` is a ruled plate with a numbered caption (`fig`, lettered per page: "Fig. 1.2a"); a number printed inside a drawing goes in its `sources`, which are printed in the margin beside it. The two flagship files show how the drawings are built.

A private project needs nothing extra: with `visibility: "private"` and an empty `links`, the index and the page show a Private mark and no link anywhere.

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
     sections: [{ id: "method", title: "Method" }],  // H2s, in the order they appear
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

   The build fails if a body uses a section id that is not in `meta.ts`, or if an entry has no registered body, so the page, the contents and ⌘K cannot drift apart.

Numbers are never typed in. The entry takes the next number in chapter 2 (entries are numbered oldest first, so existing ones keep theirs), its H2s become 2.x.1, 2.x.2 … in the order they appear, and Notes and Sources are always the last two sections. Keep `sections` in `meta.ts` in the same order as the H2s in the body, and end every body with `<Notes>` and `<Sources>`.

What the kit gives you:

| Component | Use |
|---|---|
| `sectionHeadings(meta)` → `<S id>` | H2 with an anchor. The title comes from `meta.sections`. |
| `H3` | Sub-heading with an anchor. |
| `Figure` + `Panel` | A numbered figure (`kind="Figure"`, captioned "Fig. 1") or table (`kind="Table"`) with a caption. Wrap charts and diagrams in `Panel`, the ruled plate; put a `Table` from `@/components/ui` straight inside. A drawing's caption is printed in the margin beside it on a wide screen and under it otherwise. Add `wide` to run a figure or a table with many columns across the text and the margin. Give a three-column lookup table `stack` so it stacks on a phone instead of scrolling. |
| `Code` | Code block with a label and Copy. With `shell`, `$ ` lines are commands and `#` lines are comments; Copy takes the commands. |
| `NoteRef` + `Notes` | A numbered side note. On a wide screen it is printed in the margin beside its line; below 1240px the number is a button that opens the note under the line (tap again or press Escape to close). The same notes are listed again in the Notes section. Keep them in one array and use it for both. At most two margin items (note, `Fact`, `Term`) per paragraph. |
| `Cite` + `Sources` | `[1]` in the text, pointing at the numbered source list. A source without `href` is listed as private. |
| `Fact`, `Term`, `Note` (from `@/components/ui`) | A number with its source in the margin; a term with its definition in the margin, marked once at first use (add the term to `content/glossary.ts` first); a ruled aside with a hanging label. |
| `StackBar`, `GateBars`, `SweepCharts` | Charts in HTML, CSS and SVG: parts of a whole, bars against a bar to clear, and lines across a sweep. |
| `Flow`, `Box` | A row of numbered steps; nested process and sandbox boxes. |
| `DataDetails` | "Show the numbers" under a chart. |

Three more optional files sit next to an entry:

- `export const properties` from `body.tsx`: up to four label/value cells shown under the title.
- `export const jump` from `body.tsx`: one or two section ids linked under the abstract with their numbers ("2.1.4 Results"), for the sections a reader most often wants first. Register it next to `properties` in `content/research/bodies.tsx`.
- `data.ts`: the numbers behind the entry's tables and charts, each with a comment saying which file in the source repository it was copied from.
- `content/research/numbers.ts`: results worth finding by value in ⌘K. Add a list under the entry's slug; each needs the id of the section it appears in, and a source.

The words used for types and statuses come from `content/research/labels.ts`. The Research page explains the ones in use: in the margin on a wide screen, and behind a disclosure under the entries otherwise.

How the index grows: the Research page is the opener of chapter 2 and has no numbered sections of its own, because 2.1, 2.2 … are the entries. Up to five entries are set in full, each with its numbered sections, its project and its topics. From six entries a filter by type appears and the section lists are left to the entry pages. Once entries span more than one year they are grouped under year headings. With zero entries the page shows one line of text and a link to Projects, the Home section is left out, and the contents show the chapter alone.

## Add a role

Edit `content/experience.ts` and append to `experience`. `start` and `end` are `"YYYY-MM"` (`end` can be `"present"`). Set `snapshot: true` to show the role in the short table on Home. `numbers` makes figures from the role findable in ⌘K.

## Update "Now"

Edit `content/now.ts`. `standing` is what I'm doing at the moment (Home and the top of `/now/`); `log` is the dated record below it. Use "Now" or "Ongoing" as the label when there is no sourced month. Give `live: true` to one row only.

## Skills, education, contact

- `content/about.ts`: skills by area, education, and the "outside tech" list.
- `content/site.ts`: name, positioning line, email, GitHub, LinkedIn and resume path. (`builtFor` is kept in the file but no longer shown; those names are in Experience.) It also holds `availability`, which is `null` on purpose: set it to a short line only once you want the site to say you are open to roles.

## Commit data

`lib/timeline.ts` fetches `timeline.json` from the profile repo at build time and falls back to `content/timeline.json`. To refresh the fallback, copy the latest file over it.

## Search (⌘K)

The index is built from the content files by `lib/search/` and written to `/search-index.json`. New projects, research entries, roles, metrics and glossary terms are indexed with no extra work, and every internal target gets its section number, so typing `2.1` or `4.3` finds it. To index something else, return `SearchItem`s for it from a file in `lib/search/sources/`.

## Replace the resume or photo

- Resume: overwrite `public/resume.pdf`. No phone number.
- Photos: `public/img/rishit-avatar.jpg` (square, 224px) and `public/img/rishit-portrait.jpg` (704×800).
