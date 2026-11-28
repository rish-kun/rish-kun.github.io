import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/format";
import { A } from "./Link";

/** Dot-separated mono tags. No chips, no boxes. */
export function Tags({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn("tags mono", className)} aria-label="Tags">
      {items.map((t) => (
        <li key={t} className="tag">{t}</li>
      ))}
    </ul>
  );
}

/** The quiet button: hairline border, 8px radius, 28px tall. Accent never fills it. */
export function Button({
  href,
  children,
  className,
  ...rest
}: { href?: string; children: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  if (href) {
    return <A href={href} className={cn("btn", className)}>{children}</A>;
  }
  return (
    <button type="button" className={cn("btn", className)} {...rest}>
      {children}
    </button>
  );
}

/** Key/value rows: skills, contact, anything label → value. */
export function KeyValue({ items, className }: { items: { key: ReactNode; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("kv", className)}>
      {items.map((item, i) => (
        <div key={i}>
          <dt>{item.key}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The facts strip under a project or research title: Year · Role · Status … */
export function Facts({ items, className }: { items: { key: string; value: ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("facts", className)} style={{ "--cols": items.length } as CSSProperties}>
      {items.map((item) => (
        <div key={item.key}>
          <dt className="mono">{item.key}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A list with hairline dashes instead of bullets. */
export function Dashes({ items, className }: { items: readonly ReactNode[]; className?: string }) {
  return (
    <ul className={cn("dashes", className)}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

/** A hairline. */
export function Rule({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-rule", className)} />;
}
