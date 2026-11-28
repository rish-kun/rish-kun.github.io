import Link from "next/link";
import type { CSSProperties } from "react";
import type { Tree as TreeData } from "@/lib/nav";
import { FindButton } from "./FindButton";
import { ThemeSwitch } from "./ThemeSwitch";
import { Tree } from "./Tree";

export interface ActivityData {
  bars: { label: string; total: number }[];
  total: number;
}

export function Ident({ name, place }: { name: string; place: string }) {
  return (
    <Link href="/" className="ident" aria-label={`${name}, home`}>
      <img src="/img/rishit-avatar.jpg" alt="" width={30} height={30} />
      <span>
        <b>{name}</b>
        <span>{place}</span>
      </span>
    </Link>
  );
}

/** The 8-month strip at the foot of the sidebar. Linear scale; a month with no commits is a flat tick. */
export function ActivityStrip({ activity }: { activity: ActivityData }) {
  const max = Math.max(1, ...activity.bars.map((b) => b.total));
  const count = activity.total.toLocaleString("en-US");
  return (
    <Link
      href="/now/#activity"
      className="act"
      aria-label={`Commit timeline: ${count} commits in the latest ${activity.bars.length} months.`}
    >
      <span className="act-bars" aria-hidden="true">
        {activity.bars.map((b, i) => (
          <i
            key={b.label}
            className={[b.total === 0 && "zero", i === activity.bars.length - 1 && "cur"].filter(Boolean).join(" ") || undefined}
            style={{ "--v": (b.total / max) * 100 } as CSSProperties}
            title={`${b.label}: ${b.total.toLocaleString("en-US")}`}
          />
        ))}
      </span>
      <span aria-hidden="true">
        <b>{count}</b> commits · latest {activity.bars.length} months
      </span>
    </Link>
  );
}

interface Props {
  tree: TreeData;
  activity: ActivityData;
  name: string;
  place: string;
}

/** The desktop sidebar: my name, search, the page tree, then the commit strip and the theme. */
export function Sidebar({ tree, activity, name, place }: Props) {
  return (
    <>
      <Ident name={name} place={place} />
      <FindButton />
      <Tree tree={tree} />
      <div className="side-foot">
        <ActivityStrip activity={activity} />
        <ThemeSwitch />
      </div>
    </>
  );
}
