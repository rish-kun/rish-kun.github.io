import { formatRange, type Role } from "@/content/experience";
import "./blueprint.css";

const months = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const label = (n: number) => `${SHORT[n % 12]} ${Math.floor(n / 12)}`;

/**
 * Every role as a bar on one month axis, from the first start to `now`
 * ("YYYY-MM", the month of the latest commit snapshot). A role still held
 * runs off the right edge. Drawn from content/experience.ts; the dated list
 * under it has the words.
 */
export function RoleTimeline({ roles, now }: { roles: Role[]; now: string }) {
  const end = months(now) + 1;
  const start = Math.min(...roles.map((r) => months(r.start)));
  const span = Math.max(1, end - start);
  const at = (n: number) => `${(((n - start) / span) * 100).toFixed(2)}%`;
  // A tick at each January inside the range.
  const years: number[] = [];
  for (let n = Math.ceil(start / 12) * 12; n < end - 2; n += 12) if (n > start + 1) years.push(n);

  return (
    <div
      role="img"
      aria-label={`Timeline of my roles, ${label(start)} to ${label(end - 1)}: ${roles
        .map((r) => `${r.title}, ${formatRange(r.start, r.end)}`)
        .join("; ")}.`}
      style={{ containerType: "inline-size" }}
    >
      <ol className="bp-tl" aria-hidden="true">
        {roles.map((r) => {
          const live = r.end === "present";
          return (
            <li key={r.id}>
              <span className="bp-tl-name">{r.title.split(",")[0]}</span>
              <span className="bp-tl-track">
                <span
                  className="bp-tl-bar"
                  data-live={live ? "" : undefined}
                  style={{ ["--from" as string]: at(months(r.start)), ["--to" as string]: live ? "100%" : at(months(r.end) + 1) }}
                />
              </span>
            </li>
          );
        })}
      </ol>
      <div className="bp-tl-axis" aria-hidden="true">
        <span style={{ ["--at" as string]: "0%" }}>{label(start)}</span>
        {years.map((n) => (
          // A tick close to the left end gives way to the start label where the axis is short (phones).
          <span key={n} data-near={(n - start) / span < 0.3 ? "" : undefined} style={{ ["--at" as string]: at(n) }}>
            {Math.floor(n / 12)}
          </span>
        ))}
        <span data-end="">{label(end - 1)}</span>
      </div>
    </div>
  );
}
