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

That one object is enough. The project gets a row on `/projects/`, its own page at `/projects/my-project/` (summary, `details` as "How it works", a sourced "Numbers" table, stack, links, related research, previous and next), a share image at `/projects/my-project/og.png`, a line in the sitemap, and entries in ⌘K for the project, its "How it works" section and each number.

To make the page richer, there are two optional files in `components/projects/`:

- **`extras.ts`**: add an entry under the slug for the page headline (first person, present tense if the work is current), a first-person lede, the third cell of the properties strip (`context`), a sourced month range (`when`), the one-line `flow` shown on the index, more sourced `numbers`, and a `stack` table that replaces the tags. Use `noNumbers` to say why a project has no numbers.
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

The body of the entry lives next to `meta.ts`; see the research section of this file once stage 2 has added it.

With zero entries the Research page shows one line of text, the Home section is left out, and the sidebar group collapses to a single link.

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
