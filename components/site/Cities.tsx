import { cities } from "@/content/site";
import { cx } from "@/components/ui";
import { Clock } from "./Clock";

/** Pilani and Tokyo at the two ends of the horizon, each with its live clock. */
export function Cities({ notes = false, className }: { notes?: boolean; className?: string }) {
  const [left, right] = cities;
  return (
    <div className={cx("cities", className)}>
      <p className="city">
        <b>
          {left.name} <Clock timeZone={left.timeZone} city={left.name} />
        </b>
        {notes ? <span>{left.note}</span> : null}
      </p>
      <p className="city city--cool city--end">
        <b>
          {right.name} <Clock timeZone={right.timeZone} city={right.name} />
        </b>
        {notes ? <span>{right.note}</span> : null}
      </p>
    </div>
  );
}
