import Link from "next/link";
import type { ReactNode } from "react";
import { Anchor, ArrowLink, StatusDot, TextLink } from "@/components/ui";
import { getProject } from "@/content/projects";
import {
  type ResearchEntry,
  type Source,
  researchDate,
  researchNo,
  researchStatusLabel,
  researchTypeLabel,
} from "@/content/research";
import { cx } from "@/lib/cx";
import { sourceId } from "./Inline";

/** The facts about an entry, as a small label/value list for the margin. */
export function EntryMeta({ entry, className }: { entry: ResearchEntry; className?: string }) {
  const status = researchStatusLabel[entry.status];
  const project = entry.project ? getProject(entry.project) : undefined;

  const rows: { label: string; value: ReactNode }[] = [
    { label: "Type", value: researchTypeLabel[entry.type] },
    { label: "Status", value: <StatusDot label={status.label} settled={status.settled} /> },
    { label: entry.date.month ? "Date" : "Year", value: <span className="num">{researchDate(entry.date)}</span> },
  ];
  if (project) {
    rows.push({
      label: "Project",
      value: <TextLink href={`/projects/${project.slug}/`}>{project.name}</TextLink>,
    });
  }
  if (entry.links.length) {
    rows.push({
      label: "Links",
      value: (
        <ul role="list">
          {entry.links.map((l) => (
            <li key={l.href}>
              <ArrowLink href={l.href} mark="↗" className="!text-[13px] !leading-5">
                {l.label}
              </ArrowLink>
            </li>
          ))}
        </ul>
      ),
    });
  } else if (project?.visibility === "private") {
    rows.push({ label: "Code", value: "Private, not linked" });
  }
  if (entry.tags.length) rows.push({ label: "Tags", value: entry.tags.join(", ") });

  return (
    <dl className={cx("text-[13px] leading-5", className)}>
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-4 py-1">
          <dt className="text-ink-3">{r.label}</dt>
          <dd className="text-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbered sources at the end of an entry. `[@n]` in the body links here. */
export function Sources({ sources, className }: { sources: Source[]; className?: string }) {
  if (!sources.length) return null;
  return (
    <section aria-labelledby="sources-label" className={cx("lg:grid lg:grid-cols-9 lg:gap-x-6", className)}>
      <div className="max-w-prose border-t border-rule pt-6 lg:col-span-6 lg:max-w-none">
        <h2 id="sources-label" className="t-label">
          Sources
        </h2>
        <ol role="list" className="mt-2 space-y-2">
          {sources.map((s, i) => (
            <li
              key={s.label}
              id={sourceId(i + 1)}
              className="relative scroll-mt-24 pl-7 text-[14px] leading-[22px] text-ink-2 [text-wrap:pretty] target:text-ink"
            >
              <span aria-hidden="true" className="num absolute left-0 top-0 text-[13px] text-ink-3">
                {i + 1}
              </span>
              {s.href ? (
                <Anchor href={s.href} className="link break-words">
                  {s.label}
                </Anchor>
              ) : (
                <span className="text-ink">{s.label}</span>
              )}
              {s.detail ? <>. {s.detail}</> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const pagerLink =
  "group/pager block py-6 transition-colors duration-fast ease-site focus-visible:outline-offset-[-2px]";

function PagerMeta({ entry }: { entry: ResearchEntry }) {
  return (
    <>
      {researchNo(entry.number)} · {researchTypeLabel[entry.type]} · {researchStatusLabel[entry.status].label}
    </>
  );
}

/** Previous and next entry by series number. An end of the series points back to the index. */
export function Pager({ prev, next }: { prev?: ResearchEntry; next?: ResearchEntry }) {
  const arrow = "inline-block transition-transform duration-move ease-site";
  const title =
    "t-row mt-1 block transition-colors duration-fast ease-site group-hover/pager:text-accent [text-wrap:balance]";
  return (
    <nav aria-label="More research" className="grid-12 border-t border-rule">
      <div className="grid sm:grid-cols-2 sm:gap-x-6 md:col-span-9 md:col-start-4">
        <Link href={prev ? `/research/${prev.slug}/` : "/research/"} className={pagerLink}>
          <span className="t-small block">
            <span aria-hidden="true" className={cx(arrow, "mr-1.5 group-hover/pager:-translate-x-[3px]")}>
              ←
            </span>
            {prev ? <PagerMeta entry={prev} /> : "Index"}
          </span>
          <span className={title}>{prev ? prev.title : "All research"}</span>
        </Link>
        <Link
          href={next ? `/research/${next.slug}/` : "/research/"}
          className={cx(pagerLink, "max-sm:border-t max-sm:border-rule sm:text-right")}
        >
          <span className="t-small block">
            {next ? <PagerMeta entry={next} /> : "Index"}
            <span aria-hidden="true" className={cx(arrow, "ml-1.5 group-hover/pager:translate-x-[3px]")}>
              →
            </span>
          </span>
          <span className={title}>{next ? next.title : "All research"}</span>
        </Link>
      </div>
    </nav>
  );
}
