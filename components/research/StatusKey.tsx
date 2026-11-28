import type { ResearchStatus } from "@/content/research";
import { cx, StatusMark } from "@/components/ui";
import s from "./research.module.css";

const meaning: Record<ResearchStatus, string> = {
  complete: "Finished. I do not expect it to change.",
  "working-notes": "Written up, and still being revised.",
  "in-progress": "The work itself is still under way.",
};

/** What the three status marks mean. Sits in the margin of the index. */
export function StatusKey({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className={s.keyTitle} id="status-key">
        Status marks
      </p>
      <dl className={cx(s.key)} aria-labelledby="status-key">
        {(Object.keys(meaning) as ResearchStatus[]).map((status) => (
          <div key={status}>
            <dt>
              <StatusMark status={status} />
            </dt>
            <dd>{meaning[status]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
