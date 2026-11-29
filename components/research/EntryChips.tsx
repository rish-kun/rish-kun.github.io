import { Chip } from "@/components/kit";
import { statusLabel, typeLabel, type ResearchEntry } from "@/content/research";
import { statusLook, typeHue } from "@/lib/kit/looks";

/**
 * An entry's type and status as the kit's chips. Every place that lists or
 * heads an entry uses this, so "Study" and "In progress" look the same on
 * the research index, on Home, on a project page and on the entry itself.
 * `only="status"` is for the entry's own header, where the type is already
 * the eyebrow's first word.
 */
export function EntryChips({ entry: e, only }: { entry: ResearchEntry; only?: "status" }) {
  const status = statusLook[e.status];
  return (
    <span className="kit-chip-row">
      {!only && <Chip hue={typeHue[e.type]}>{typeLabel[e.type]}</Chip>}
      <Chip hue={status.hue === "grey" ? undefined : status.hue} mark={status.mark}>
        {statusLabel[e.status]}
      </Chip>
    </span>
  );
}
