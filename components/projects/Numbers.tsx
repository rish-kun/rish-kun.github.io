import type { ReactNode } from "react";

/**
 * The numbers block: a figure in mono on the left, what it measures beside it.
 * Same hairline rows as the skills list on About (`.kv`).
 */
export function Numbers({ items }: { items: [value: string, label: ReactNode][] }) {
  return (
    <dl className="kv">
      {items.map(([value, label], n) => (
        <div key={n}>
          <dt>
            <span className="ev-value">{value}</span>
          </dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Shown instead of the block when a project has no figure to stand behind. */
export function NoNumbers({ children }: { children: ReactNode }) {
  return (
    <dl className="kv">
      <div>
        <dt>
          <span className="ev-value">—</span>
        </dt>
        <dd>{children}</dd>
      </div>
    </dl>
  );
}

const SCAN: [store: string, scalar: string, simd: string, speedup: string, throughput: string][] = [
  ["10,000 × 768", "3,277 µs", "1,097 µs", "2.99×", "26.1 GiB/s"],
  ["100,000 × 768", "32,714 µs", "10,943 µs", "2.99×", "26.1 GiB/s"],
  ["10,000 × 1536", "7,438 µs", "2,740 µs", "2.71×", "20.9 GiB/s"],
  ["100,000 × 1024", "46,691 µs", "16,335 µs", "2.86×", "23.4 GiB/s"],
];

/** semantic-cache: the SIMD vs scalar table from the README (its “us” written as µs). */
export function ScanTable() {
  const th = "pb-2 pr-4 text-left font-normal last:pr-0";
  const td = "py-[9px] pr-4 last:pr-0";
  return (
    <figure className="mt-8">
      <table className="mono w-full border-collapse text-ink-2">
        <caption className="vh">Full nearest-neighbour scan, scalar kernel against the NEON kernel</caption>
        <thead>
          <tr className="border-b border-rule-2 text-ink-3">
            <th scope="col" className={th}>
              Store × dim
            </th>
            <th scope="col" className={th}>
              Scalar
            </th>
            <th scope="col" className={th}>
              SIMD
            </th>
            <th scope="col" className={th}>
              Speedup
            </th>
            <th scope="col" className={`${th} hidden sm:table-cell`}>
              SIMD throughput
            </th>
          </tr>
        </thead>
        <tbody>
          {SCAN.map(([store, scalar, simd, speedup, throughput]) => (
            <tr key={store} className="border-b border-rule">
              <th scope="row" className={`${td} whitespace-nowrap text-left font-normal text-ink`}>
                {store}
              </th>
              <td className={td}>{scalar}</td>
              <td className={`${td} text-ink`}>{simd}</td>
              <td className={td}>{speedup}</td>
              <td className={`${td} hidden sm:table-cell`}>{throughput}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="mt-3 text-pretty text-small text-ink-3">
        A full nearest-neighbour scan with each dot-product kernel. Both columns scan the identical store and query.
      </figcaption>
    </figure>
  );
}
