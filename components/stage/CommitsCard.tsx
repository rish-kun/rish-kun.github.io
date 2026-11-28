import type { CSSProperties } from "react";
import { recentCommitMonths, shortMonth } from "@/content/commits";
import { cx } from "@/components/ui";
import { StageCard } from "./Card";

/** Real data: monthly commits for the last eight months, from timeline.json. */
export function CommitsCard() {
  const months = recentCommitMonths(8);
  const total = months.reduce((n, m) => n + m.total, 0);
  const max = Math.max(...months.map((m) => m.total));
  // Square-root scale, so one very large month does not flatten the rest.
  const h = (n: number) => ({ height: `${Math.max(4, Math.round(Math.sqrt(n / max) * 100))}%` }) as CSSProperties;

  return (
    <StageCard
      href="/projects/"
      label={`Commit history: ${total.toLocaleString("en-US")} commits in the last eight months. Open projects.`}
      title="Commits · last 8 months"
      className="card--commits"
    >
      <p className="cm-total">
        {total.toLocaleString("en-US")}
        <span>across public, private and organisation repositories</span>
      </p>
      <ol className="cm-bars">
        {months.map((m) => (
          <li key={m.month} className={cx(m.total === max && "cm-max")}>
            <i style={h(m.total)} />
            <span>{shortMonth(m.month)}</span>
          </li>
        ))}
      </ol>
      <p className="cm-note">Square-root scale · peak {max.toLocaleString("en-US")}</p>
    </StageCard>
  );
}
