// Rating math from the MSUN SPMS manual and the latest OPCR/IPCR forms.
import type { Rating, Section } from "../types";

/** A4 = average of the Q, E, T cells that were rated (blank cells are skipped). */
export function average(r: Rating): number | null {
  const rated = [r.q, r.e, r.t].filter((n): n is number => n !== null);
  return rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : null;
}

/** Ave. score = % distribution x A4 (example: 15% x 4.33 = 0.650). */
export function score(weight: number, r: Rating): number {
  const a = average(r);
  return a === null ? 0 : (weight / 100) * a;
}

/** Final average rating = sum of all Ave. scores. */
export function finalRating(rows: { weight: number }[], pick: (i: number) => Rating): number {
  return rows.reduce((sum, row, i) => sum + score(row.weight, pick(i)), 0);
}

export const isComplete = (r: Rating) => r.q !== null && r.e !== null && r.t !== null;

/** Adjectival rating as written in the MSUN SPMS manual. */
export function adjectival(n: number): string {
  if (n <= 0) return "Not yet rated";
  if (n >= 5) return "Outstanding";
  if (n >= 4) return "Very Satisfactory";
  if (n >= 3) return "Satisfactory";
  if (n >= 2) return "Unsatisfactory";
  return "Poor";
}

export const fmt2 = (n: number | null) => (n === null ? "—" : n.toFixed(2));
export const fmt3 = (n: number) => n.toFixed(3);

export const SECTIONS: { key: Section; label: string; weight: number }[] = [
  { key: "Strategic", label: "I. STRATEGIC PRIORITIES", weight: 40 },
  { key: "Core", label: "II. CORE FUNCTION", weight: 40 },
  { key: "Support", label: "III. SUPPORT FUNCTION", weight: 20 },
];
