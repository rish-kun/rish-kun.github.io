import type { CSSProperties, ReactNode } from "react";
import {
  formatResearchDate,
  research,
  researchHref,
  typeLabel,
  type Block,
  type ResearchBody,
  type ResearchMeta,
} from "@/content/research";
import { getProject, projectHref } from "@/content/projects";
import { site } from "@/content/site";
import {
  A,
  cx,
  EntryRow,
  Figure,
  Grid,
  QuietLink,
  RichText,
  Rows,
  Section,
  StatusMark,
  Tags,
  TextLink,
  Wrap,
} from "@/components/ui";
import { Contents, type ContentsItem } from "./Contents";
import { researchFigures } from "./figures";
import s from "./research.module.css";

/** Sidenote ids are `sn-1`, `sn-2` …; RichText's `[^n]` links to them. */
const NOTE_PREFIX = "sn";
const noteNumbers = (text: string) => [...text.matchAll(/\[\^(\d+)\]/g)].map((m) => Number(m[1]));
const two = (n: number) => String(n).padStart(2, "0");

/* ── Facts strip under the header ─────────────────────────────────── */

export function ArticleFacts({ entry }: { entry: ResearchMeta }) {
  const project = entry.project ? getProject(entry.project) : undefined;
  return (
    <Wrap>
      <Grid className={s.strip}>
        <p className={cx("col-margin", s.author)}>
          {site.name}
          <span>{site.affiliation}</span>
        </p>
        <dl className={cx("col-body", s.stripFacts)}>
          <div>
            <dt>Type</dt>
            <dd>{typeLabel[entry.type]}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusMark status={entry.status} />
            </dd>
          </div>
          <div>
            <dt>Published</dt>
            <dd className="nums">{formatResearchDate(entry.date)}</dd>
          </div>
          <div>
            <dt>Code</dt>
            <dd>
              {entry.links.length > 0
                ? entry.links.map((l) => (
                    <TextLink key={l.href} href={l.href}>
                      {l.label}
                    </TextLink>
                  ))
                : "Private, not linked"}
            </dd>
          </div>
          {project ? (
            <div>
              <dt>Project</dt>
              <dd>
                <TextLink href={projectHref(project.slug)}>{project.title}</TextLink>
              </dd>
            </div>
          ) : null}
          <div className={s.filed}>
            <dt>Filed under</dt>
            <dd>
              <Tags items={entry.tags} />
            </dd>
          </div>
        </dl>
      </Grid>
    </Wrap>
  );
}

/* ── Body ─────────────────────────────────────────────────────────── */

type Counters = { h2: number; figure: number; table: number; code: number };

function renderBlock(block: Block, c: Counters, style: CSSProperties, key: number): ReactNode {
  switch (block.kind) {
    case "h2":
      c.h2 += 1;
      return (
        <h2 key={key} id={block.id} style={style}>
          <span className={s.h2n} aria-hidden="true">
            {two(c.h2)}
          </span>
          {block.title}
        </h2>
      );
    case "h3":
      return (
        <h3 key={key} style={style}>
          {block.title}
        </h3>
      );
    case "p":
      return (
        <p key={key} style={style}>
          <RichText notePrefix={NOTE_PREFIX}>{block.text}</RichText>
        </p>
      );
    case "list": {
      const items = block.items.map((item, i) => (
        <li key={i}>
          <span>
            <RichText notePrefix={NOTE_PREFIX}>{item}</RichText>
          </span>
        </li>
      ));
      return block.ordered ? (
        <ol key={key} style={style}>
          {items}
        </ol>
      ) : (
        <ul key={key} style={style} className={block.ruled ? s.ruled : undefined}>
          {items}
        </ul>
      );
    }
    case "quote":
      return (
        <blockquote key={key} style={style}>
          <p>
            <RichText>{block.text}</RichText>
          </p>
        </blockquote>
      );
    case "code": {
      c.code += 1;
      return (
        <div key={key} style={style} className={s.listing}>
          <Figure
            bare
            label={`Listing ${c.code}`}
            caption={block.caption ? <RichText>{block.caption}</RichText> : undefined}
          >
            <pre tabIndex={0}>
              <code>
                {block.code.split("\n").map((line, i, all) => (
                  <span key={i} className={line.startsWith("#") ? s.dim : undefined}>
                    {line.startsWith("$ ") ? (
                      <>
                        <span className={s.prompt}>$ </span>
                        {line.slice(2)}
                      </>
                    ) : (
                      line
                    )}
                    {i < all.length - 1 ? "\n" : null}
                  </span>
                ))}
              </code>
            </pre>
          </Figure>
        </div>
      );
    }
    case "table": {
      c.table += 1;
      const label = `Table ${c.table}`;
      const marked = new Set((block.mark ?? []).map(([r, col]) => `${r}:${col}`));
      return (
        <div key={key} style={style} className={block.wide ? s.wide : undefined}>
          <Figure
            bare
            label={label}
            caption={block.caption ? <RichText>{block.caption}</RichText> : undefined}
          >
            <div className={s.tableScroll} tabIndex={0} role="group" aria-label={label}>
              <table className={s.table}>
                <thead>
                  <tr>
                    {block.columns.map((col) => (
                      <th key={col.label} scope="col" className={col.align === "right" ? s.right : undefined}>
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, col) => {
                        const def = block.columns[col];
                        const cls = cx(
                          def?.align === "right" && s.right,
                          def?.mono && s.monoCell,
                          marked.has(`${r}:${col}`) && s.marked,
                        );
                        const text = <RichText>{cell}</RichText>;
                        return col === 0 ? (
                          <th key={col} scope="row" className={cls}>
                            {text}
                          </th>
                        ) : (
                          <td key={col} className={cls}>
                            {text}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Figure>
        </div>
      );
    }
    case "figure": {
      c.figure += 1;
      const Drawing = researchFigures[block.figure];
      if (!Drawing) throw new Error(`components/research/figures: no figure "${block.figure}"`);
      return (
        <div key={key} style={style} className={block.wide ? s.wide : undefined}>
          <Figure label={`Fig. ${c.figure}`} caption={<RichText>{block.caption}</RichText>}>
            <Drawing />
          </Figure>
        </div>
      );
    }
  }
}

/** Blocks that carry notes, or that reach into the margin, end the room a note above them may use. */
const blocksMargin = (b: Block) =>
  ((b.kind === "table" || b.kind === "figure") && b.wide === true) ||
  (b.kind === "p" && noteNumbers(b.text).length > 0) ||
  (b.kind === "list" && b.items.some((i) => noteNumbers(i).length > 0));

export function ArticleBody({ body }: { body: ResearchBody }) {
  const { blocks, notes = [], sources = [] } = body;
  const contents: ContentsItem[] = blocks
    .filter((b): b is Extract<Block, { kind: "h2" }> => b.kind === "h2")
    .map((b, i) => ({ id: b.id, label: b.title, n: two(i + 1) }));
  if (sources.length > 0) contents.push({ id: "sources", label: "Sources" });

  const counters: Counters = { h2: 0, figure: 0, table: 0, code: 0 };
  const out: ReactNode[] = [];

  blocks.forEach((block, i) => {
    const row = i + 1;
    out.push(renderBlock(block, counters, { "--row": row } as CSSProperties, i));

    const refs = block.kind === "p" ? noteNumbers(block.text) : block.kind === "list" ? block.items.flatMap(noteNumbers) : [];
    if (refs.length === 0) return;
    // In the margin the note may run down beside the blocks that follow, until one of them needs the margin.
    let span = 1;
    while (i + span < blocks.length && !blocksMargin(blocks[i + span])) span += 1;
    out.push(
      <aside
        key={`side-${i}`}
        className={cx("notes", s.side)}
        style={{ "--row": row, "--span": span } as CSSProperties}
        aria-label={refs.length === 1 ? `Note ${refs[0]}` : `Notes ${refs.join(", ")}`}
      >
        {refs.map((n) => {
          const note = notes[n - 1];
          if (!note) throw new Error(`research body: [^${n}] has no matching note`);
          return (
            <p key={n} className="note" id={`${NOTE_PREFIX}-${n}`}>
              <span className="note-n" aria-hidden="true">
                {n}
              </span>
              <span>
                <RichText>{note.text}</RichText>
                {note.source ? (
                  <>
                    {" "}
                    <A className="link" href={note.source.href}>
                      {note.source.label}
                    </A>
                  </>
                ) : null}
                <a className={s.back} href={`#${NOTE_PREFIX}-ref-${n}`} aria-label={`Back to the text at note ${n}`}>
                  ↩
                </a>
              </span>
            </p>
          );
        })}
      </aside>,
    );
  });

  if (sources.length > 0) {
    const row = blocks.length + 1;
    out.push(
      <h2 key="sources-h" id="sources" style={{ "--row": row } as CSSProperties}>
        Sources
      </h2>,
      <ol key="sources" className={cx("notes", s.sources)} style={{ "--row": row + 1 } as CSSProperties}>
        {sources.map((src, i) => (
          <li key={i} className="note">
            <span className="note-n" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <RichText>{src}</RichText>
            </span>
          </li>
        ))}
      </ol>,
    );
  }

  return (
    <Wrap>
      <Grid className={s.frame}>
        <div className="col-margin">
          <Contents items={contents} />
        </div>
        <div className={cx("prose", s.body)}>{out}</div>
      </Grid>
    </Wrap>
  );
}

/** Shown when an entry has metadata but no body yet. */
export function ArticlePending() {
  return (
    <Wrap>
      <Grid className={s.frame}>
        <p className={cx("col-body standfirst", s.pending)}>
          Only the abstract is published so far. The full write-up will follow here.
        </p>
      </Grid>
    </Wrap>
  );
}

/* ── Foot: the entries on either side ─────────────────────────────── */

export function MoreResearch({ slug }: { slug: string }) {
  const i = research.findIndex((r) => r.slug === slug);
  const neighbours = [
    { label: "Newer", entry: i > 0 ? research[i - 1] : undefined },
    { label: "Older", entry: i >= 0 ? research[i + 1] : undefined },
  ].filter((n): n is { label: string; entry: ResearchMeta } => n.entry !== undefined);

  return (
    <Section
      id="more"
      title={neighbours.length > 0 ? "More research" : "Research"}
      note={neighbours.length > 0 ? "The entries on either side of this one." : undefined}
      more={{ label: "Research index", href: "/research/" }}
    >
      {neighbours.length > 0 ? (
        <Rows>
          {neighbours.map(({ label, entry }) => (
            <EntryRow
              key={entry.slug}
              when={<span className={s.moreWhen}>{label}</span>}
              title={entry.title}
              href={researchHref(entry.slug)}
              abstract={entry.abstract}
              side={
                <>
                  <b>{typeLabel[entry.type]}</b>
                  <StatusMark status={entry.status} />
                </>
              }
            />
          ))}
        </Rows>
      ) : (
        <p className={cx("standfirst", s.pending)}>
          This is the only entry so far. <QuietLink href="/research/">Back to the index</QuietLink>
        </p>
      )}
    </Section>
  );
}
