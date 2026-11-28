# Writing a research entry

An entry is two files in this folder, plus one line in each of two registries.

| File | Holds |
| --- | --- |
| `<slug>.ts` | `meta`: title, kicker, date, type, status, abstract, tags, links, project |
| `<slug>.body.ts` | `body`: the text as a list of typed blocks, the margin notes, the sources |
| `index.ts` | add the `meta` import to `all` |
| `bodies.ts` | add the `body` import under the slug |

The page is `/research/<slug>/`. Home shows the latest three entries, and the
index and the "More research" links update on their own. An entry with `meta`
but no body still gets a page that shows the abstract, so you can publish the
metadata first.

## Rules for facts

- Every number needs a source you can link or name. Put the source in a note
  or under `sources`.
- `date.year` only, unless the month is sourced.
- Set `status` honestly: `in-progress` (the work is under way), `working-notes`
  (written up, still changing), `complete`.
- Private work: leave `links` empty. The page then says "Private, not linked".

## Blocks

`body.blocks` is an array. Text fields are "rich": `*italic*`, `` `code` ``,
`[label](href)` and `[^n]`.

```ts
{ kind: "h2", id: "results", title: "Results" }   // numbered; id is the anchor and the contents entry
{ kind: "h3", title: "A smaller heading" }
{ kind: "p", text: "A paragraph with a note.[^1]" }
{ kind: "list", items: ["One", "Two"] }           // ordered: true for 1, 2, 3; ruled: true for limits
{ kind: "quote", text: "One line worth pulling out." }
{ kind: "code", code: "# comment\n$ command", caption: "What it does." }
{ kind: "table", caption: "…", columns: [{ label: "Model", mono: true }, { label: "Recall", align: "right" }],
  rows: [["a", "0.1"]], wide: true, mark: [[0, 1]] }
{ kind: "figure", figure: "scan", caption: "…", wide: true }
```

- Figures, tables and listings number themselves in order ("Fig. 1", "Table 1",
  "Listing 1"). Refer to them by that number in the text.
- `wide: true` lets a table or figure run across the margin on large screens.
- `mark` sets cells in the accent colour, as `[row, column]` pairs from zero.
- In a listing, lines starting with `#` are dimmed and a leading `$ ` is drawn
  as a prompt that is not selected when copying.

## Notes

`body.notes` is the list of margin notes. `[^1]` in a paragraph refers to
`notes[0]`. On screens 1200px and wider the note sits in the margin beside its
paragraph; below that it follows the paragraph. Give a note a `source`
(`{ label, href }`) when the claim has one.

Keep to one or two notes per paragraph. A note may run down beside the
following blocks until the next note or wide block.

## Sources

`body.sources` is a list of rich strings, printed at the end under "Sources".

## Figures

A figure is a React component drawn with the site's type and colour tokens (no
images), registered by name in `components/research/figures/index.ts`.
`Strip` in that folder draws a row of labelled cells and covers most diagrams.

## What the index does as it grows

- No entries: one sentence, and Home leaves its Research section out.
- Type filters appear once two types exist.
- Year headings appear once entries span more than one year.
- Past six entries the rows tighten and abstracts clamp to two lines.
