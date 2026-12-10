import type { Metric } from "@/content/resume";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Eased (cubic out) integer value for a count-up at `progress` (0..1, clamped). */
export function countUpValue(progress: number, target: number): number {
  const p = Math.min(1, Math.max(0, progress));
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(eased * target);
}

export function formatMetric(m: Metric, v: number): string {
  return `${m.prefix ?? ""}${v.toLocaleString("en-US")}${m.suffix}`;
}

function parseMonth(s: string, now: Date): number {
  if (s === "Present") return now.getFullYear() * 12 + now.getMonth();
  const [mon, year] = s.split(" ");
  const idx = MONTHS.indexOf(mon);
  if (idx < 0 || !year) throw new Error(`Bad month: ${s}`);
  return Number(year) * 12 + idx;
}

/** Months from start to end, counting both end months. */
export function monthsBetween(start: string, end: string, now: Date = new Date()): number {
  return parseMonth(end, now) - parseMonth(start, now) + 1;
}

export function formatTenure(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo`;
  return m === 0 ? `${y} yr` : `${y} yr ${m} mo`;
}
