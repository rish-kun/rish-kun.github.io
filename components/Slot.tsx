"use client";

type Props = {
  /** Changes whenever the value does, so the new value fades in. */
  valueKey: string | number;
  onSwap: () => void;
  label?: string;
  title?: string;
  describedBy?: string;
  children: React.ReactNode;
};

/**
 * An underlined, swappable part of a sentence. It is a span with the button
 * role rather than a <button>, because a real button cannot wrap across lines
 * and these sit inside very large type.
 */
export default function Slot({ valueKey, onSwap, label, title, describedBy, children }: Props) {
  return (
    <span
      role="button"
      tabIndex={0}
      className="slot"
      title={title}
      aria-label={label}
      aria-describedby={describedBy}
      onClick={onSwap}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSwap();
        }
      }}
    >
      <span key={valueKey} className="slot-value">
        {children}
      </span>
    </span>
  );
}
