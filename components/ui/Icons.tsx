const base = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function SearchIcon({ size = 15 }: { size?: number }) {
  return (
    <svg {...base} width={size} height={size}>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.2 10.2 3.3 3.3" />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg {...base} width={18} height={18}>
      <path d="M2.5 4.75h11M2.5 8h11M2.5 11.25h11" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg {...base} width={18} height={18}>
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  );
}
