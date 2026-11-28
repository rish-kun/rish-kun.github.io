import type { Project } from "@/content/projects";
import { AREAS, lookOfProject } from "@/content/wiki";
import { Cover } from "@/components/ui/Cover";
import { Icon } from "@/components/ui/Icon";

/**
 * The Projects cover: one row per area, one tile per project in it, each
 * in that project's own hue with its icon, and its name where there is
 * room. A project that spans two areas has a tile in both rows, as it has
 * a card in both lanes of the board. Drawn from `areas` in
 * content/projects.ts; nothing is typed here.
 */
export function IndexCover({ projects }: { projects: Project[] }) {
  const rows = AREAS.map((area) => ({ area, in: projects.filter((p) => p.areas.includes(area)) })).filter(
    (r) => r.in.length,
  );
  return (
    <Cover
      hue="grey"
      label={`Projects by area: ${rows.map((r) => `${r.area}, ${r.in.map((p) => p.name).join(", ")}`).join("; ")}.`}
      note={`${projects.length} projects by area, one tile per project in each of its areas`}
    >
      <ol className="pjc" aria-hidden="true">
        {rows.map((r) => (
          <li key={r.area}>
            <span>{r.area}</span>
            <span className="pjc-t">
              {r.in.map((p) => {
                const look = lookOfProject(p.slug);
                return (
                  <i key={p.slug} className={`h-${look.hue}`}>
                    <Icon name={look.icon} size={11} />
                    <b>{p.name}</b>
                  </i>
                );
              })}
            </span>
          </li>
        ))}
      </ol>
    </Cover>
  );
}
