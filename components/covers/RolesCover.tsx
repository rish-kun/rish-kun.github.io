import type { CSSProperties } from "react";
import { formatRange, type Role } from "@/content/experience";
import type { Hue } from "@/content/wiki";
import { Cover } from "@/components/ui/Cover";

const HUES: Hue[] = ["violet", "teal", "amber", "blue", "rose", "green", "clay"];

const index = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};

/**
 * About's cover: my roles on one time axis, drawn from the start and end
 * months in content/experience.ts. A role that is still running has an
 * open right end. `through` is the last month on the axis ("YYYY-MM").
 */
export function RolesCover({ roles, through }: { roles: Role[]; through: string }) {
  if (!roles.length) return null;
  const start = Math.min(...roles.map((r) => index(r.start)));
  const end = index(through) + 1;
  const span = Math.max(1, end - start);
  const pct = (n: number) => `${(n / span) * 100}%`;

  const years: number[] = [];
  for (let y = Math.ceil(start / 12); y * 12 < end; y++) years.push(y);

  return (
    <Cover
      hue="grey"
      label={`My roles over time: ${roles
        .map((r) => `${r.title}, ${r.org}, ${formatRange(r.start, r.end)}`)
        .join("; ")}.`}
      note="My roles on one time axis, from their start and end months"
    >
      <div className="cv-roles" aria-hidden="true">
        {years.map((y) => (
          <span key={y} className="cv-year" style={{ left: pct(y * 12 - start) }}>
            {y}
          </span>
        ))}
        <ol>
          {roles.map((r, i) => {
            const from = index(r.start) - start;
            const to = r.end === "present" ? span : index(r.end) + 1 - start;
            // Where the label fits: on a bar that spans most of the axis, else on the side with room.
            const label = (to - from) / span > 0.6 ? "on" : to / span > 0.72 ? "before" : "after";
            return (
              <li
                key={r.id}
                className={`h-${HUES[i % HUES.length]} ${label}${r.end === "present" ? " open" : ""}`}
                style={{ "--from": pct(from), "--len": pct(to - from) } as CSSProperties}
              >
                <i />
                <span>{r.title.split(",")[0]}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </Cover>
  );
}
