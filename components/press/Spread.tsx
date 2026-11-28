import { EDITIONS, editionRange, fmt, type Book } from "@/lib/books";
import { coverVars } from "./CoverArt";
import { FlowPlate } from "./Plates";
import { ReadButton } from "./ReadButton";

const LEDES: Record<string, { lede: string; more: string }> = {
  "claude-tracker": {
    lede:
      "A team that shares Claude subscriptions needs one plain answer: who is using how much, on which model. The obvious way to get it is to send everyone’s transcripts to a server. claude-tracker is built around the opposite rule: transcripts never leave the machine they were written on.",
    more:
      "cctrack, a Rust CLI, parses them locally and sends only counts to a Go API on Neon Postgres. A Claude Code plugin gates work on login and uploads after every turn; releases ship four checksummed binaries, and old clients get a 426 and keep their data until they update.",
  },
  "semantic-cache": {
    lede:
      "An in-memory cache in C++20 that sits in front of an OpenAI-compatible API and answers repeated questions from memory, but only when it really is the same question. “Sort a list in Python” and “sort a list in C++” must never share an answer.",
    more:
      "After a normalized exact match, it scans every stored embedding in one contiguous float array with NEON and AVX2 kernels. Memory is a hard budget with Greedy-Dual-Size eviction, and warm state is saved as a CRC-32 checksummed snapshot that is never overwritten when corrupt.",
  },
};

/** A two-page spread from a flagship volume: text on the verso, the plate on the recto. */
export function Spread({ b }: { b: Book }) {
  const e = EDITIONS[b.slug];
  const t = LEDES[b.slug];
  return (
    <article className="spread" style={coverVars(b)} aria-labelledby={`sp-${b.slug}`}>
      <div className="page page-verso">
        <p className="pg-run">
          <span>Volume {b.roman}</span>
          <span>{editionRange(e)}</span>
        </p>
        <h3 id={`sp-${b.slug}`} className="pg-title" style={{ fontFamily: b.face }} data-slug={b.slug}>
          {b.title}
        </h3>
        <p className="pg-sub">{b.subtitle}</p>
        <p className="pg-p pg-lede">{t.lede}</p>
        <p className="pg-p">{t.more}</p>
        <dl className="pg-specs">
          {b.specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="pg-actions">
          <ReadButton slug={b.slug}>
            Read the chapter
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ReadButton>
          {b.links.map((l) => (
            <a key={l.href} className="btn btn-quiet" href={l.href} target="_blank" rel="noreferrer">
              {l.label}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5.5 10.5 10.5 5.5M6 5.5h4.5V10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
        <p className="pg-folio">{b.vol * 2 - 1}</p>
      </div>
      <div className="page page-recto">
        <p className="pg-run pg-run-r">
          <span>{b.stack.slice(0, 3).join(" · ")}</span>
          <span>{fmt(e.commits)} commits</span>
        </p>
        <figure className="pg-fig">
          <div className="pg-plate">
            <FlowPlate slug={b.slug} variant="tall" />
          </div>
          <figcaption>
            <span className="ch-fig-n">Fig. {b.roman}.1</span>{" "}
            {b.slug === "claude-tracker"
              ? "Everything inside the dashed line stays on the laptop. One arrow crosses it, and it carries numbers."
              : "The lookup path: exact match, then a flat SIMD scan, then the LLM and a budgeted insert."}
          </figcaption>
        </figure>
        <p className="pg-folio pg-folio-r">{b.vol * 2}</p>
      </div>
    </article>
  );
}
