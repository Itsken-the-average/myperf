// Read-only helpers that work out numbers from the data.
import type { IpcrTask, OpcrTask, State, User } from "../data/types";
import { isGraded, totalOf } from "../lib/rating";

export const userById = (s: State, id?: string) => s.users.find((u) => u.id === id);
export const officeByCode = (s: State, code?: string) => s.offices.find((o) => o.code === code);
export const deptByCode = (s: State, code?: string) => s.depts.find((d) => d.code === code);
export const nameOf = (s: State, id?: string) => userById(s, id)?.name ?? "—";

export const ipcrTasksOf = (s: State, ownerId: string) => s.ipcrTasks.filter((t) => t.ownerId === ownerId);
export const opcrTasksOf = (s: State, office: string) => s.opcrTasks.filter((t) => t.office === office);

export function ipcrFormOf(s: State, ownerId: string) {
  return s.ipcrForms.find((f) => f.ownerId === ownerId) ?? { ownerId, status: "open" as const };
}
export function opcrFormOf(s: State, office: string) {
  return s.opcrForms.find((f) => f.office === office) ?? { office, status: "open" as const };
}

/** A task is done when it has evidence, or it needs none and was marked done. */
export const isDone = (t: IpcrTask) => t.evidence.length > 0 || (t.noEvidence && t.done);

export function progressOf(tasks: IpcrTask[]) {
  const done = tasks.filter(isDone).length;
  return { done, total: tasks.length, pct: tasks.length ? Math.round((done * 100) / tasks.length) : 0 };
}

export function lastUpload(tasks: { evidence: { uploadedAt: string }[] }[]): string | undefined {
  const all = tasks.flatMap((t) => t.evidence.map((e) => e.uploadedAt)).sort();
  return all[all.length - 1];
}

/** People who own an IPCR in an office (chairs, faculty, staff). */
export function peopleOf(s: State, office: string): User[] {
  return s.users.filter((u) => u.office === office && (u.role === "employee" || u.role === "chair"));
}

export function ipcrTotal(s: State, ownerId: string) {
  const tasks = ipcrTasksOf(s, ownerId);
  return { total: totalOf(tasks), graded: tasks.filter((t) => isGraded(t.grade)).length, count: tasks.length };
}

export function opcrTotal(tasks: OpcrTask[]) {
  return { total: totalOf(tasks), graded: tasks.filter((t) => isGraded(t.grade)).length, count: tasks.length };
}

/** Who the IPCR goes to for grading: the Dean or Head of the owner's office. */
export function raterOf(s: State, ownerId: string): User | undefined {
  const u = userById(s, ownerId);
  const o = officeByCode(s, u?.office);
  return userById(s, o?.headId);
}

/** The OVC user who grades an office's OPCR. */
export function checkerOf(s: State, office: string): User | undefined {
  const o = officeByCode(s, office);
  return s.users.find((u) => u.role === o?.checker);
}

export function unreadCount(s: State, userId: string) {
  return s.notices.filter((n) => n.to === userId && !n.read).length;
}
