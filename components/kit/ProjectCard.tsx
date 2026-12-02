import type { ReactNode } from "react";
import { IntentLink as Link } from "@/components/ui/IntentLink";
import { projectHref, type Project } from "@/content/projects";
import { areaHue, hueClass, lookOfProject } from "@/lib/kit/looks";
import { statusOf } from "@/lib/kit/status";
import { Fact } from "@/components/ui/Fact";
import { Chip, Chips } from "./Chip";
import { PageIcon } from "./PageIcon";
import { Unbroken } from "./Unbroken";
import { ProjectCover } from "./covers/ProjectCover";
import "./kit.css";
import "./kit-motion.css";

/** The chips a card shows: status ("Building now" or the year), Private, then areas. */
export function ProjectChips({ project: p, areas = true }: { project: Project; areas?: boolean }) {
  const status = statusOf(p);
  return (
    <Chips
      className="kit-card-chips"
      label="Status and areas"
      items={[
        status.kind === "building" ? (
          <Chip hue="green" mark="dot">
            {status.label}
          </Chip>
        ) : (
          <Chip mark="ring">{status.label}</Chip>
        ),
        p.visibility === "private" && (
          <Chip outline icon="lock">
            Private
          </Chip>
        ),
        // Areas last: on a narrow card the ones that do not fit on the line are left off (kit.css).
        ...(areas
          ? p.areas.map((a) => (
              <Chip key={a} hue={areaHue[a]} className="kit-chip-area">
                {a}
              </Chip>
            ))
          : []),
      ]}
    />
  );
}

export interface ProjectCardProps {
  project: Project;
  /** How many receipts (sourced numbers) to show, 0 to hide them. Default 3. */
  receipts?: number;
  /** Status, area and Private chips. Default true. */
  tags?: boolean;
  /** Area chips inside the tags. Default true. */
  areas?: boolean;
  /** The cover band on top. Default true. */
  cover?: boolean;
  /**
   * Which line to use as the summary: the one-liner (default), the benefit
   * line, the full summary, or none. "auto" is the one-liner when the card
   * shows a receipt and the full summary when the project has no number to
   * show, so a card without receipts says more in words instead of leaving
   * a gap above its chips.
   */
  summary?: "short" | "benefit" | "full" | "auto" | false;
  /**
   * The line itself, in place of `summary`: for a line that carries its own
   * receipts (a project's tension line, see <Sourced> in components/projects/parts.tsx).
   */
  line?: ReactNode;
  /** A link at the foot of the card, on the chips' line. It sits above the card's own link, like a receipt. */
  foot?: ReactNode;
  /** "side": the cover is a panel down the card's left edge, not a band on top, for a card that is one of a list. */
  layout?: "stack" | "side";
  /** Heading level of the name. Default h3. */
  as?: "h2" | "h3" | "h4";
  /** compact: smaller cover band, no receipts, no tags (each still overridable). */
  variant?: "full" | "compact";
  className?: string;
}

/**
 * A project as a card, in the style of the wiki's gallery (round10/refs/
 * cards.png): its cover drawing, icon chip + name + mono alias, one line,
 * a hairline, up to three receipts, and chips.
 *
 * The whole card is the link (the name's link is stretched over it), and
 * each receipt stays its own focusable button above that layer, so a
 * keyboard user tabs to the card, then to its receipts.
 *
 * r10-motion: the card carries its project's hue and `data-spot`, so the
 * pointer's light on it is in that hue (kit-motion.css), and its cover
 * plays once when the card is hovered or focused.
 */
export function ProjectCard({
  project: p,
  variant = "full",
  receipts = variant === "compact" ? 0 : 3,
  tags = variant !== "compact",
  areas = true,
  cover = true,
  summary = "short",
  line: ownLine,
  foot,
  layout = "stack",
  as: H = "h3",
  className = "",
}: ProjectCardProps) {
  const look = lookOfProject(p.slug);
  const shown = p.metrics.slice(0, Math.max(0, receipts));
  const kind = summary === "auto" ? (shown.length > 0 ? "short" : "full") : summary;
  const line =
    kind === "benefit" ? (p.benefit ?? p.short) : kind === "full" ? p.summary : kind === "short" ? p.short : null;
  return (
    <article
      className={`kit-card ${hueClass(look.hue)} ${className}`.trim()}
      data-variant={variant}
      data-layout={layout === "side" ? "side" : undefined}
      data-spot
    >
      {cover && <ProjectCover slug={p.slug} className="kit-card-cover" />}
      <div className="kit-card-body">
        <H className="kit-card-title">
          <PageIcon icon={look.icon} hue={look.hue} size="md" />
          <Link href={projectHref(p.slug)} className="kit-card-link">
            {p.name}
          </Link>
          {p.command && <code className="kit-card-alias">{p.command}</code>}
        </H>
        {ownLine ? (
          <p className="kit-card-summary">{ownLine}</p>
        ) : (
          line && (
            <p className="kit-card-summary">
              <Unbroken>{line}</Unbroken>
            </p>
          )
        )}
        {shown.length > 0 && (
          <ul className="kit-card-receipts" aria-label={`${p.name} in numbers`}>
            {shown.map((m) => (
              <li key={m.value + m.label}>
                <Fact source={m.source}>{m.value}</Fact> <Unbroken>{m.label}</Unbroken>
              </li>
            ))}
          </ul>
        )}
        {foot ? (
          <div className="kit-card-foot">
            {tags && <ProjectChips project={p} areas={areas} />}
            <span className="kit-card-more">{foot}</span>
          </div>
        ) : (
          tags && <ProjectChips project={p} areas={areas} />
        )}
      </div>
    </article>
  );
}

/** A responsive grid of cards: 3 columns where they fit, down to 1 (--kit-card-min sets the breakpoint). */
export function ProjectCardGrid({
  projects,
  label = "Projects",
  ...card
}: { projects: Project[]; label?: string } & Omit<ProjectCardProps, "project">) {
  return (
    <ul className="kit-cards" aria-label={label} data-spot-group>
      {projects.map((p) => (
        <li key={p.slug}>
          <ProjectCard project={p} {...card} />
        </li>
      ))}
    </ul>
  );
}
