import Link from "next/link";
import { projectHref, type Project } from "@/content/projects";
import { AREAS, areaHue, isBuildingNow, lookOfProject } from "@/content/wiki";
import { ProjectCover } from "@/components/covers/ProjectCover";
import { Chip, Chips } from "@/components/ui/Chip";
import { Fact } from "@/components/ui/Fact";
import { Icon } from "@/components/ui/Icon";
import { PageIcon } from "@/components/ui/PageIcon";
import { Table } from "@/components/ui/Table";

/**
 * The Projects database, as three views over content/projects.ts: a
 * gallery of cards, a table, and a board grouped by area. Home shows them
 * with its three selected projects first; the projects index can pass all
 * of them and add filters on top.
 */

/** The chips every view shows for a project. Status appears only when the Now page states it. */
export function ProjectChips({ p, areas = true }: { p: Project; areas?: boolean }) {
  return (
    <Chips>
      {isBuildingNow(p) && (
        <Chip hue="green" mark="dot">
          Building now
        </Chip>
      )}
      {areas &&
        p.areas.map((a) => (
          <Chip key={a} hue={areaHue[a]}>
            {a}
          </Chip>
        ))}
      {p.visibility === "private" && (
        <Chip outline icon="lock">
          Private
        </Chip>
      )}
    </Chips>
  );
}

function Name({ p, size = "md" }: { p: Project; size?: "sm" | "md" }) {
  const look = lookOfProject(p.slug);
  return (
    <>
      <PageIcon icon={look.icon} hue={look.hue} size={size} />
      <Link href={projectHref(p.slug)} className="stretch">
        {p.name}
      </Link>
    </>
  );
}

export function ProjectCard({ p, numbers = 3 }: { p: Project; numbers?: number }) {
  const shown = p.metrics.slice(0, numbers);
  return (
    <article className="card">
      <span className="card-cov">
        <ProjectCover slug={p.slug} />
      </span>
      <div className="card-b">
        <h3 className="card-t">
          <Name p={p} />
          {p.command && <code>{p.command}</code>}
        </h3>
        <p className="card-s">{p.short}</p>
        {shown.length > 0 && (
          <ul className="card-n" aria-label={`${p.name} in numbers`}>
            {shown.map((m) => (
              <li key={m.value + m.label}>
                <Fact source={m.source} page={projectHref(p.slug)}>
                  {m.value}
                </Fact>{" "}
                {m.label}
              </li>
            ))}
          </ul>
        )}
        <ProjectChips p={p} />
      </div>
    </article>
  );
}

export function ProjectGallery({ projects, label = "Projects" }: { projects: Project[]; label?: string }) {
  return (
    <ul className="gallery" aria-label={label}>
      {projects.map((p) => (
        <li key={p.slug}>
          <ProjectCard p={p} />
        </li>
      ))}
    </ul>
  );
}

export function ProjectTable({ projects, label = "All projects" }: { projects: Project[]; label?: string }) {
  return (
    <Table ruled hover stack label={label}>
      <thead>
        <tr>
          <th scope="col">
            <Icon name="file" size={13} />
            Name
          </th>
          <th scope="col">
            <Icon name="tag" size={13} />
            Area
          </th>
          <th scope="col">
            <Icon name="cal" size={13} />
            Year
          </th>
          <th scope="col">
            <Icon name="hash" size={13} />
            Lead number
          </th>
          <th scope="col">
            <Icon name="code" size={13} />
            Source
          </th>
        </tr>
      </thead>
      <tbody>
        {projects.map((p) => {
          const lead = p.metrics[0];
          const repo = p.links.find((l) => l.label === "GitHub");
          return (
            <tr key={p.slug}>
              <th scope="row" className="nm">
                <span className="nm-in">
                  <Name p={p} />
                </span>
                {isBuildingNow(p) && (
                  <Chip hue="green" mark="dot">
                    Building now
                  </Chip>
                )}
              </th>
              <td data-label="Area">
                <Chips>
                  {p.areas.map((a) => (
                    <Chip key={a} hue={areaHue[a]}>
                      {a}
                    </Chip>
                  ))}
                </Chips>
              </td>
              <td data-label="Year" className="num">
                {p.year}
              </td>
              <td data-label="Lead number">
                {lead ? (
                  <>
                    <b className="num">
                      <Fact source={lead.source} page={projectHref(p.slug)}>
                        {lead.value}
                      </Fact>
                    </b>
                    <small>{lead.label}</small>
                  </>
                ) : (
                  <span className="mut">—</span>
                )}
              </td>
              <td data-label="Source">
                {p.visibility === "private" || !repo ? (
                  <Chip outline icon="lock">
                    Private
                  </Chip>
                ) : (
                  <a className="lnk raise" href={repo.href} target="_blank" rel="noopener noreferrer">
                    GitHub
                    <Icon name="ext" size={12} className="lnk-ext" />
                  </a>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}

/** Lanes by area. A project that spans two areas appears in both, as it would in any grouped view. */
export function ProjectBoard({ projects }: { projects: Project[] }) {
  return (
    <div className="board" role="list" aria-label="Projects by area">
      {AREAS.map((area) => {
        const inArea = projects.filter((p) => p.areas.includes(area));
        if (!inArea.length) return null;
        return (
          <section key={area} className="lane" role="listitem" aria-label={`${area}: ${inArea.length}`}>
            <h3 className="lane-h">
              <Chip hue={areaHue[area]}>{area}</Chip>
              <span className="num">{inArea.length}</span>
            </h3>
            <ul>
              {inArea.map((p) => (
                <li key={p.slug} className="bcard">
                  <b>
                    <Name p={p} size="sm" />
                  </b>
                  <p>{p.short}</p>
                  <ProjectChips p={p} areas={false} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/**
 * "Start here": the flagship projects as two compact rows, each with one
 * plain line and one sourced number. In the rail on wide screens and
 * straight under the Home actions on narrow ones, so both are in reach
 * within the first screen on a phone.
 */
export function StartHere({ projects, id }: { projects: Project[]; id: string }) {
  return (
    <div className="start">
      <h2 id={id}>
        <Icon name="pin" size={13} />
        Start here
      </h2>
      <ul aria-labelledby={id}>
        {projects.map((p) => {
          const lead = p.metrics[0];
          return (
            <li key={p.slug}>
              <b>
                <Name p={p} size="sm" />
              </b>
              <p>{p.short}</p>
              {lead && (
                <p className="start-n">
                  <Fact source={lead.source} page={projectHref(p.slug)}>
                    {lead.value}
                  </Fact>{" "}
                  {lead.label}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
