import { formatCount } from "@/lib/timeline";

/** A count in the dot-matrix face. The face is monospaced, so the comma is tucked in. */
export default function Numeral({ value }: { value: number }) {
  const parts = formatCount(value).split(",");
  return (
    <span className="numeral">
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <span className="numeral-sep">,</span>}
          {part}
        </span>
      ))}
    </span>
  );
}
