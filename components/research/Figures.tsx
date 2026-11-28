import type { BarsFigure, FigureSpec, FlowFigure, PanelsFigure } from "@/content/research";
import { cx } from "@/lib/cx";

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * Grouped horizontal bars. Every bar carries its value as text, so the
 * chart reads the same without colour and to a screen reader.
 */
function Bars({ figure }: { figure: BarsFigure }) {
  const max = Math.max(...figure.groups.flatMap((g) => g.values));
  const last = figure.series.length - 1;
  return (
    <div>
      <ul role="list" aria-hidden="true" className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-[12.5px] leading-5 text-ink-2">
        {figure.series.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span className={cx("h-2 w-3.5 rounded-[1px]", i === last ? "bg-accent" : "bg-rule-2")} />
            {s}
          </li>
        ))}
      </ul>
      <ul role="list" className="border-t border-ink">
        {figure.groups.map((g) => (
          <li
            key={g.label}
            className="grid gap-x-4 gap-y-1.5 border-b border-rule py-3 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center"
          >
            <span className="font-mono text-[12.5px] leading-5 text-ink-2">{g.label}</span>
            <span className="grid gap-y-1">
              {g.values.map((v, i) => (
                <span key={figure.series[i]} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cx("h-2 flex-none rounded-[1px]", i === last ? "bg-accent" : "bg-rule-2")}
                    style={{ width: `calc((100% - 84px) * ${(v / max).toFixed(4)})`, minWidth: 2 }}
                  />
                  <span
                    className={cx(
                      "num whitespace-nowrap text-[13px] leading-4",
                      i === last ? "text-ink" : "text-ink-3",
                    )}
                  >
                    <span className="sr-only">{figure.series[i]}: </span>
                    {fmt(v)} {figure.unit}
                  </span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Steps joined by arrows: a row on wide screens, a column on phones. */
function Flow({ figure }: { figure: FlowFigure }) {
  const n = figure.steps.length;
  return (
    <div>
      <ol
        role="list"
        className="grid gap-y-0 sm:gap-x-6 sm:[grid-template-columns:var(--flow-cols)]"
        style={{ ["--flow-cols" as string]: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {figure.steps.map((s, i) => (
          <li
            key={s.title}
            className="relative border-t border-rule-2 py-3 first:border-ink max-sm:grid max-sm:grid-cols-[28px_1fr] sm:border-ink sm:pb-0"
          >
            <span className="num block text-[12.5px] leading-6 text-ink-3 sm:leading-5">{i + 1}</span>
            <span className="block">
              <span className="block font-serif text-[18px] font-medium leading-6 tracking-[-0.004em] sm:mt-1">
                {s.title}
              </span>
              {s.detail ? <span className="t-small mt-0.5 block text-ink-2">{s.detail}</span> : null}
            </span>
            {i < n - 1 ? (
              <span
                aria-hidden="true"
                className="absolute right-0 top-3 text-[13px] leading-5 text-ink-3 max-sm:hidden"
              >
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      {figure.loop ? (
        <>
          {/* The return line runs from under the last step back to the first. */}
          <div aria-hidden="true" className="relative mt-4 h-3 border-x border-b border-rule-2 max-sm:hidden">
            <svg
              viewBox="0 0 9 6"
              className="absolute -left-[5px] -top-px h-[6px] w-[9px] fill-none stroke-ink-3"
              strokeWidth="1"
            >
              <path d="M0.5 5.5 4.5 1 8.5 5.5" />
            </svg>
          </div>
          <p className="t-small mt-2 max-sm:border-t max-sm:border-rule-2 max-sm:pt-3 sm:text-center">
            <span aria-hidden="true" className="mr-1.5 sm:hidden">
              ↑
            </span>
            {figure.loop}
            <span className="sr-only">: back to step 1</span>
          </p>
        </>
      ) : null}
    </div>
  );
}

/** Bounded panels side by side. A dashed outline marks every panel after the first. */
function Panels({ figure }: { figure: PanelsFigure }) {
  return (
    <div>
      <ul role="list" className="grid gap-3 sm:grid-cols-3 sm:gap-6">
        {figure.panels.map((p, i) => (
          <li key={p.title} className={cx("border border-rule-2 px-4 pb-4 pt-3", i > 0 && "border-dashed")}>
            {p.tag ? <span className="t-mono block text-ink-2">{p.tag}</span> : null}
            <span className="mt-1 block font-serif text-[18px] font-medium leading-6 tracking-[-0.004em]">
              {p.title}
            </span>
            <span className="t-small mt-1 block text-ink-2">{p.detail}</span>
          </li>
        ))}
      </ul>
      {figure.across ? (
        <p className="mt-3 border-t border-ink pt-3 text-[14px] leading-[22px] text-ink-2 [text-wrap:pretty] sm:mt-6">
          {figure.across}
        </p>
      ) : null}
    </div>
  );
}

export function FigureBody({ figure }: { figure: FigureSpec }) {
  if (figure.type === "bars") return <Bars figure={figure} />;
  if (figure.type === "flow") return <Flow figure={figure} />;
  return <Panels figure={figure} />;
}
