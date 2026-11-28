import Link from "next/link";
import type { Project } from "@/content/types";
import {
  type ResearchEntry,
  researchDate,
  researchNo,
  researchStatusLabel,
  researchTypeLabel,
} from "@/content/research";
import { FigureStrip, MetaLine, Row } from "./Rows";
import { StackLine, StatusDot, TagLine } from "./Tags";

const titleLink =
  "stretch transition-colors duration-fast ease-site group-hover/row:text-accent focus-visible:outline-none";
const rowFocus =
  "has-[a.stretch:focus-visible]:outline has-[a.stretch:focus-visible]:outline-2 has-[a.stretch:focus-visible]:outline-offset-4 has-[a.stretch:focus-visible]:outline-accent";

/** The large project row: year, name, summary, three figures, stack. Links to the project page. */
export function WorkRow({ project, compact }: { project: Project; compact?: boolean }) {
  return (
    <Row k={project.year} size="work" keyCols={1} className={rowFocus}>
      <h3 className="t-title flex flex-wrap items-baseline gap-x-3">
        <Link href={`/projects/${project.slug}/`} className={titleLink}>
          {project.name}
        </Link>
        {project.alias ? <code className="t-mono">{project.alias}</code> : null}
        {project.visibility === "private" ? (
          <span className="font-sans text-[13px] leading-5 tracking-normal text-ink-3">Private</span>
        ) : null}
        <span
          aria-hidden="true"
          className="ml-auto font-sans text-[15px] text-ink-3 transition-[transform,color] duration-move ease-site group-hover/row:translate-x-1 group-hover/row:text-accent"
        >
          →
        </span>
      </h3>
      <p className="mt-2 max-w-measure text-ink-2 [text-wrap:pretty]">{project.summary}</p>
      {!compact && project.figures?.length ? <FigureStrip figures={project.figures} className="mt-6" /> : null}
      <StackLine items={project.stack} className="mt-4" />
    </Row>
  );
}

/** A research entry row: number and year, title, abstract, type, status, tags. */
export function ResearchRow({ entry }: { entry: ResearchEntry }) {
  const status = researchStatusLabel[entry.status];
  return (
    <Row k={`${researchNo(entry.number)} · ${researchDate(entry.date)}`} className={rowFocus}>
      <h3 className="t-row">
        <Link href={`/research/${entry.slug}/`} className={titleLink}>
          {entry.title}
        </Link>
      </h3>
      <p className="t-body-s mt-1 max-w-measure text-ink-2 [text-wrap:pretty]">{entry.abstract}</p>
      <MetaLine>
        <span>{researchTypeLabel[entry.type]}</span>
        <StatusDot label={status.label} settled={status.settled} />
        <TagLine tags={entry.tags} />
      </MetaLine>
    </Row>
  );
}
