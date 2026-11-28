const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026" → "2026", "2026-11" → "November 2026", "2026-11-03" → "3 November 2026". */
export function formatDate(date: string): string {
  const [y, m, d] = date.split("-");
  if (!m) return y;
  const month = MONTHS[Number(m) - 1];
  return d ? `${Number(d)} ${month} ${y}` : `${month} ${y}`;
}

export function yearOf(date: string): string {
  return date.slice(0, 4);
}

export function shortMonth(month: string): string {
  return MONTHS[Number(month.split("-")[1]) - 1].slice(0, 3);
}

export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
