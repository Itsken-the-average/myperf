// Rating rules from the SPMS manual.
// A = average of the given Q, E, T. Score = weight x A. Final = sum of scores.
import type { Grade } from "../data/types";

export function avgOf(g: Grade): number | null {
  const v = [g.q, g.e, g.t].filter((x): x is number => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export function isGraded(g: Grade): boolean {
  return g.q != null && g.e != null && g.t != null;
}

export function scoreOf(g: Grade, weight: number): number | null {
  const a = avgOf(g);
  return a == null ? null : (a * weight) / 100;
}

export function totalOf(items: { grade: Grade; weight: number }[]): number {
  return items.reduce((sum, t) => sum + (scoreOf(t.grade, t.weight) ?? 0), 0);
}

/** E.3.3 of the SPMS manual */
export function adjectival(x: number | null | undefined): string {
  if (x == null || isNaN(x)) return "—";
  if (x >= 5) return "Outstanding";
  if (x >= 4) return "Very Satisfactory";
  if (x >= 3) return "Satisfactory";
  if (x >= 2) return "Unsatisfactory";
  return "Poor";
}

export function f2(x: number | null | undefined): string {
  return x == null || isNaN(x) ? "—" : x.toFixed(2);
}
