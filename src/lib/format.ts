import { now } from "./clock";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jul 8, 2027" */
export function fmtDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** "Jul 8, 2027 · 10:05 AM" */
export function fmtDateTime(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${fmtDate(iso)} · ${h}:${m} ${ap}`;
}

/** whole days between two dates (b - a) */
export function daysBetween(a: string | Date, b: string | Date): number {
  const da = new Date(typeof a === "string" ? a : a.getTime());
  const db = new Date(typeof b === "string" ? b : b.getTime());
  da.setHours(0, 0, 0, 0);
  db.setHours(0, 0, 0, 0);
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

/** "5 days before the deadline", "on the deadline", "2 days late" */
export function timingLabel(uploadedAt: string, deadline: string): string {
  const d = daysBetween(uploadedAt, deadline + "T23:59:00+08:00");
  if (d > 0) return `${d} day${d === 1 ? "" : "s"} early`;
  if (d === 0) return "on time";
  return `${-d} day${d === -1 ? "" : "s"} late`;
}

/** "16 days left" / "due today" / "3 days late" */
export function daysLeft(deadline: string): string {
  const d = daysBetween(now(), deadline + "T23:59:00+08:00");
  if (d > 1) return `${d} days left`;
  if (d === 1) return "1 day left";
  if (d === 0) return "due today";
  return `${-d} day${d === -1 ? "" : "s"} late`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function greeting(): string {
  const h = now().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function fileSize(bytes: number): string {
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

let counter = 0;
export function uid(prefix = "id"): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

/** True when two lists hold the same items (any order). */
export const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
