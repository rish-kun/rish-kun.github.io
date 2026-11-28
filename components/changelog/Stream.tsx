import type { ReactNode } from "react";
import { kindLabel, kindMark, type ChangeEntry } from "@/lib/changelog";
import { Fact } from "@/components/ui/Fact";
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusBadge } from "@/components/ui/Tag";
import { TextLink } from "@/components/ui/TextLink";

/** The sentence, with a commit count the timeline confirms turned into a receipt in place. */
function Rest({ entry }: { entry: ChangeEntry }) {
  const { rest, inline } = entry;
  if (!inline) return <>{rest}</>;
  const at = rest.indexOf(inline.text);
  return (
    <>
      {rest.slice(0, at)}
      <Fact source={inline.source}>{inline.text}</Fact>
      {rest.slice(at + inline.text.length)}
    </>
  );
}

/**
 * Tidies the source line: "Résumé" is dropped when a fuller résumé source is
 * there, and sections of the same file are listed after it once.
 */
function compact(sources: string[]): string[] {
  const out: string[] = [];
  const files = new Map<string, number>();
  for (const src of sources) {
    if (src === "Résumé" && sources.some((s) => s.startsWith("Résumé · "))) continue;
    const cut = src.indexOf(", “");
    const file = cut > 0 ? src.slice(0, cut) : null;
    if (file && files.has(file)) out[files.get(file)!] += src.slice(cut);
    else {
      if (file) files.set(file, out.length);
      out.push(src);
    }
  }
  return out;
}

function Entry({ entry }: { entry: ChangeEntry }) {
  // A link either finishes the sentence ("…is written up in my working notes.") or stands after it.
  const finishes = entry.link && !/[.!?]$/.test(entry.rest.trim());
  return (
    <li className="cl-e" id={entry.anchor} data-kind={entry.kind} data-state={entry.state}>
      <div className="cl-when">
        <span className="cl-tag">
          <span aria-hidden="true">{entry.tag}</span>
          <span className="sr-only">{entry.tagLabel}</span>
        </span>
        <span className="cl-kind">
          <i aria-hidden="true">{kindMark[entry.kind]}</i> {kindLabel[entry.kind]}
        </span>
      </div>
      <span className="cl-node" aria-hidden="true" />
      <div className="cl-body">
        {entry.badges.length > 0 && (
          <p className="cl-badges">
            {entry.badges.map((b) => (
              <StatusBadge key={b.label} tone={b.tone}>
                {b.label}
              </StatusBadge>
            ))}
          </p>
        )}
        <p className="cl-text">
          <b>{entry.leadHref ? <SmartLink href={entry.leadHref}>{entry.lead}</SmartLink> : entry.lead}</b>
          <Rest entry={entry} />
          {entry.link && (
            <>
              {" "}
              <TextLink href={entry.link.href}>{finishes ? entry.link.label : `${entry.link.label} →`}</TextLink>
              {finishes ? "." : ""}
            </>
          )}
        </p>
        {entry.stats.length > 0 && (
          <dl className="cl-stats">
            {entry.stats.map((s) => (
              <div key={s.value + s.label}>
                <dt>
                  <Fact source={s.source}>{s.value}</Fact>
                </dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        )}
        {entry.src.length > 0 && (
          <p className="cl-src">
            <span>src</span> {compact(entry.src).join("; ")}
          </p>
        )}
      </div>
    </li>
  );
}

export interface StreamGroup {
  /** Anchor for "On this page". */
  id: string;
  title: string;
  note?: ReactNode;
  entries: ChangeEntry[];
}

/**
 * The changelog rail: a tag gutter, a line of nodes, and the entries. The
 * filter (components/changelog/Filter.tsx) sets data-filter on the wrapper
 * and CSS does the hiding, so the stream itself needs no JavaScript.
 */
export function Stream({ id, groups, children }: { id: string; groups: StreamGroup[]; children?: ReactNode }) {
  return (
    <div className="cl" id={id} data-filter="all">
      {groups.map((g) => (
        <section key={g.id} className="cl-g" aria-labelledby={g.id}>
          <div className="cl-gh">
            <h3 id={g.id}>{g.title}</h3>
            {g.note && <p>{g.note}</p>}
          </div>
          <ol>
            {g.entries.map((e) => (
              <Entry key={e.id} entry={e} />
            ))}
          </ol>
        </section>
      ))}
      {children}
    </div>
  );
}
