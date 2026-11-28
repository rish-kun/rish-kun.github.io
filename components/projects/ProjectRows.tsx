import { Evidence, Row, Rows } from "@/components/ui";
import { projectMeta, type Project } from "@/content/projects";
import { extras } from "./extras";

/**
 * Project rows for the index. Every row carries one sourced figure in the
 * aside (or a dash). Flagships say more in the same row: the binary name, a
 * one-line path through the system and two more figures.
 */
export function ProjectRows({ items }: { items: Project[] }) {
  return (
    <Rows>
      {items.map((p) => {
        const more = p.flagship ? extras[p.slug] : undefined;
        return (
          <Row
            key={p.slug}
            href={`/projects/${p.slug}/`}
            title={p.name}
            sub={p.flagship ? p.alias : undefined}
            desc={p.blurb}
            meta={projectMeta(p, p.flagship ? 6 : 3)}
            aside={
              <>
                <span className="block">
                  <Evidence {...p.evidence} />
                </span>
                {more?.figures?.map((f) => (
                  <span key={f.caption} className="block lg:mt-2.5">
                    <Evidence {...f} />
                  </span>
                ))}
              </>
            }
          >
            {more?.path ? <span className="mono mt-2 block text-ink-2">{more.path}</span> : null}
          </Row>
        );
      })}
    </Rows>
  );
}
