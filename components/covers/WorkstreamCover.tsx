import type { Hue } from "@/content/wiki";
import { formatCount, monthLabel, visibleGroups, type TimelineMonth } from "@/lib/timeline";
import { Cover } from "@/components/ui/Cover";

const HUES: Hue[] = ["clay", "teal", "violet", "amber", "blue", "rose", "green"];

/**
 * Now's cover: what each of the last months went to. One column per month,
 * every column the same height, split by each workstream's share of that
 * month's commits (labels from timeline.json). It shows the mix, not the
 * volume; the chart further down the page shows the volume. The largest
 * workstreams over the window get a hue each, the rest are grey.
 */
export function WorkstreamCover({ months, window = 8 }: { months: TimelineMonth[]; window?: number }) {
  const shown = months.slice(-window);
  if (!shown.length) return null;

  const totals = new Map<string, number>();
  for (const m of shown) for (const g of visibleGroups(m)) totals.set(g.label, (totals.get(g.label) ?? 0) + g.commits);
  const ranked = [...totals].sort((a, b) => b[1] - a[1]).map(([label]) => label);
  const hueOf = (label: string): Hue => HUES[ranked.indexOf(label)] ?? "grey";

  const first = shown[0].month;
  const last = shown[shown.length - 1].month;

  return (
    <Cover
      hue="grey"
      label={`Each month from ${monthLabel(first, true)} to ${monthLabel(
        last,
        true,
      )} as one column, split by each workstream’s share of that month’s commits. The table under “Commit timeline” lists the largest workstreams and the totals.`}
      note={
        <>
          Each month’s commits by workstream, as shares, {monthLabel(first, true)} – {monthLabel(last, true)} ·{" "}
          <a href="#activity">counts</a>
        </>
      }
    >
      <div className="cv-stacks" aria-hidden="true">
        {shown.map((m) => {
          const groups = visibleGroups(m)
            .filter((g) => g.commits > 0)
            .sort((a, b) => b.commits - a.commits);
          return (
            <div key={m.month} className="cv-stack">
              <div className="cv-col">
                {groups.map((g) => (
                  <i
                    key={g.label}
                    className={`h-${hueOf(g.label)}`}
                    style={{ flexGrow: g.commits }}
                    title={`${monthLabel(m.month, true)} · ${g.label}: ${formatCount(g.commits)}`}
                  />
                ))}
              </div>
              <span>{monthLabel(m.month)}</span>
            </div>
          );
        })}
      </div>
    </Cover>
  );
}
