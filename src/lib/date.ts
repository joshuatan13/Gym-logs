export function todayISO(): string {
  const d = new Date();
  return toISO(d);
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysBetween(aISO: string, bISO: string): number {
  const a = new Date(aISO + "T00:00:00");
  const b = new Date(bISO + "T00:00:00");
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function daysAgo(iso: string): number {
  return daysBetween(iso, todayISO());
}

export function relativeDay(iso: string): string {
  const n = daysAgo(iso);
  if (n === 0) return "Today";
  if (n === 1) return "Yesterday";
  if (n < 7) return `${n} days ago`;
  if (n < 14) return "Last week";
  return `${Math.floor(n / 7)} weeks ago`;
}

export function weekdayShort(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" });
}

/** Mon=0 … Sun=6 for today. */
export function todayWeekIndex(): number {
  const js = new Date().getDay(); // Sun=0
  return (js + 6) % 7;
}
