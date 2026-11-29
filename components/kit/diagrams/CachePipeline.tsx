import { lookOfProject, type Hue } from "@/lib/kit/looks";
import { cachePipeline as P } from "@/lib/kit/flagships";
import { DiagramFigure, type DiagramCaption, Node } from "./parts";

/**
 * semantic-cache's request pipeline: six stages from prompt to stored
 * response, with the two exits where the cache answers without the model.
 * Ported from the wiki's project page. Exits sit to the right of their
 * stage and drop beneath it under 640px.
 */
export function CachePipeline({ hue, caption, className }: { hue?: Hue; caption?: DiagramCaption; className?: string }) {
  return (
    <DiagramFigure
      label={P.label}
      hue={hue ?? lookOfProject("semantic-cache").hue}
      caption={caption}
      className={className}
    >
      <ol className="kit-pipe">
        {P.stages.map((s) => (
          <li key={s.n} data-via={s.via}>
            <Node node={s} />
            {s.exit && (
              <div className="kit-pipe-exit">
                <b>{s.exit.title}</b>
                {s.exit.detail}
              </div>
            )}
          </li>
        ))}
      </ol>
    </DiagramFigure>
  );
}
