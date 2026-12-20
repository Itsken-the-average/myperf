// Every change to the data goes through one of these functions.
// They receive a copy of the state (d) and change it.
import type { AppealStatus, DirEntry, FileRef, Grade, IpcrTask, Role, Section, State } from "../data/types";
import { nowISO } from "../lib/clock";
import { uid } from "../lib/format";
import { checkerOf, ipcrFormOf, ipcrTasksOf, nameOf, officeByCode, opcrFormOf, raterOf, userById } from "./selectors";

export function notify(d: State, to: string | undefined, text: string, link?: string) {
  if (!to) return;
  d.notices.unshift({ id: uid("n"), to, text, at: nowISO(), read: false, link });
}
export function log(d: State, text: string) {
  d.activity.unshift({ id: uid("ac"), text, at: nowISO() });
}
const ohrmId = (d: State) => d.users.find((u) => u.role === "ohrm")?.id;

// ------------------------------------------------------------ OHRM
/** The sheet each template must have (from the MSUN SPMS workbook). */
export const REQUIRED_SHEETS: Record<"opcr" | "ipcr", string[]> = { opcr: ["OPCRF"], ipcr: ["IPCRF"] };
export function setTemplate(d: State, kind: "opcr" | "ipcr", file: string, size: string, sheets: string[] | null = null) {
  const old = d.templates[kind];
  const missing = sheets ? REQUIRED_SHEETS[kind].filter((r) => !sheets.some((s) => s.trim().toUpperCase() === r)) : [];
  d.templates[kind] = {
    file, size, uploadedAt: nowISO(), prev: old.file ? { file: old.file, size: old.size, uploadedAt: old.uploadedAt } : undefined,
    sheets: sheets ?? undefined, check: sheets === null ? "unknown" : missing.length ? "missing" : "ok", missing,
  };
  log(d, `OHRM uploaded the ${kind.toUpperCase()} template (${file})`);
}
/** Cancel: undo the last upload (go back to the file before it, or to none). */
export function cancelTemplate(d: State, kind: "opcr" | "ipcr") {
  const p = d.templates[kind].prev;
  d.templates[kind] = p?.file ? { ...p } : {};
}
/** Remove: delete the uploaded template. */
export function removeTemplate(d: State, kind: "opcr" | "ipcr") {
  d.templates[kind] = {};
  log(d, `OHRM removed the ${kind.toUpperCase()} template`);
}
export function releaseTemplate(d: State, kind: "opcr" | "ipcr") {
  d.templates[kind].released = nowISO();
  d.users.filter((u) => u.role !== "ohrm").forEach((u) => notify(d, u.id, `OHRM released the new ${kind.toUpperCase()} template.`));
  log(d, `OHRM released the ${kind.toUpperCase()} template`);
}

// ------------------------------------------------------------ Accounts (OHRM) and passwords
/** OHRM adds a MyPerf account for an employee found in the campus HR list.
 *  The first password is the employee ID; the employee can change it with "Forgot password". */
export function addAccount(d: State, e: DirEntry, role: Role, office: string, dept?: string) {
  const parts = e.name.trim().split(/\s+/);
  const last = parts[parts.length - 1];
  d.users.push({
    id: uid("u"), empId: e.empId, password: e.empId, name: e.name, last,
    initials: (parts[0][0] + last[0]).toUpperCase(), role, office, dept: dept || undefined,
    position: role === "chair" ? "Chairperson" : role === "dean" ? "Dean" : role === "head" ? "Head" : e.position, email: e.email,
  });
  log(d, `OHRM added an account for ${e.name} (${e.empId})`);
}
export function setPassword(d: State, userId: string, password: string) {
  const u = d.users.find((x) => x.id === userId);
  if (u) u.password = password;
}

// ------------------------------------------------------------ OME
/** OME confirms the APCR: it becomes final and can then be assigned. Empty rows are dropped. */
export function confirmApcrDraft(d: State) {
  d.apcr.tasks = d.apcr.tasks.filter((t) => t.mfo.trim() || t.measure.trim() || t.target.trim());
  d.apcr.competencies = d.apcr.competencies.filter((c) => c.name.trim() || c.indicator.trim());
  d.apcr.status = "approved";
  d.apcr.approvedAt = nowISO();
  log(d, "OME confirmed the APCR (final)");
}
/** Start over: one empty row in each section. */
export function blankApcr(d: State) {
  d.apcr.tasks = (["Strategic", "Core", "Support"] as Section[]).map((section) => ({ id: uid("a"), section, mfo: "", pap: "", measure: "", target: "", divisions: [] }));
  d.apcr.competencies = [{ id: uid("c"), name: "", indicator: "" }];
}
export function addApcrRow(d: State, section: Section, which: "apcr" | "apcrNext" = "apcr") {
  d[which]?.tasks.push({ id: uid("a"), section, mfo: "", pap: "", measure: "", target: "", divisions: [] });
}
/** Start a new APCR: one empty row in each section and one empty competency. */
export function newApcr(d: State, period: string) {
  d.apcrNext = {
    status: "draft", period,
    tasks: (["Strategic", "Core", "Support"] as Section[]).map((section) => ({ id: uid("a"), section, mfo: "", pap: "", measure: "", target: "", divisions: [] })),
    competencies: [{ id: uid("c"), name: "", indicator: "" }],
  };
}
export function submitApcr(d: State) {
  d.apcr.status = "submitted";
  log(d, "OME submitted the APCR for approval");
}
export function approveApcr(d: State) {
  d.apcr.status = "approved";
  d.apcr.approvedAt = nowISO();
  log(d, "The APCR was approved");
}

/** Choosing divisions creates (or removes) the task in each division's OPCR. */
export function setDivisions(d: State, apcrId: string, divisions: string[]) {
  const a = d.apcr.tasks.find((t) => t.id === apcrId);
  if (!a) return;
  const before = a.divisions;
  a.divisions = divisions;
  for (const office of divisions.filter((o) => !before.includes(o))) {
    d.opcrTasks.push({
      id: `${office}-${a.id}`, office, apcrId: a.id, section: a.section, task: a.mfo, measure: a.measure, target: a.target,
      deadline: "2027-06-30", weight: 10, assignees: [], evidence: [], grade: { q: null, e: null, t: null },
    });
    notify(d, officeByCode(d, office)?.headId, `New OPCR task from the OME: ${a.mfo}`);
  }
  for (const office of before.filter((o) => !divisions.includes(o))) {
    d.opcrTasks = d.opcrTasks.filter((t) => !(t.apcrId === a.id && t.office === office && t.evidence.length === 0 && t.assignees.length === 0));
  }
}

export function approveOpcr(d: State, office: string) {
  const f = d.opcrForms.find((x) => x.office === office);
  if (f) f.approvedByOme = nowISO();
  else d.opcrForms.push({ office, status: "open", approvedByOme: nowISO() });
  notify(d, officeByCode(d, office)?.headId, "The OME approved your office OPCR.");
}
export function approveIpcr(d: State, ownerId: string) {
  const f = d.ipcrForms.find((x) => x.ownerId === ownerId);
  if (f) f.approvedByOme = nowISO();
  else d.ipcrForms.push({ ownerId, status: "open", approvedByOme: nowISO() });
  notify(d, ownerId, "The OME approved your IPCR.");
}

// ------------------------------------------------------------ Dean / Head: assign
function makeIpcrTask(d: State, opcrTaskId: string, ownerId: string, fromId: string): IpcrTask {
  const o = d.opcrTasks.find((t) => t.id === opcrTaskId)!;
  return {
    id: uid("i"), ownerId, opcrTaskId, section: o.section, task: o.task, pap: d.apcr.tasks.find((a) => a.id === o.apcrId)?.pap ?? "",
    measure: o.measure, target: o.target, actual: "", deadline: o.deadline, weight: 5, fromId, noEvidence: false, done: false,
    evidence: [], grade: { q: null, e: null, t: null },
  };
}

/** Sync IPCR tasks for one OPCR task to a list of people. Tasks with files are kept. */
function syncPeople(d: State, opcrTaskId: string, people: string[], before: string[], fromId: string) {
  const task = d.opcrTasks.find((t) => t.id === opcrTaskId);
  for (const p of people.filter((x) => !before.includes(x))) {
    if (!d.ipcrTasks.some((t) => t.ownerId === p && t.opcrTaskId === opcrTaskId)) {
      d.ipcrTasks.push(makeIpcrTask(d, opcrTaskId, p, fromId));
      if (!d.ipcrForms.some((f) => f.ownerId === p)) d.ipcrForms.push({ ownerId: p, status: "open" });
      notify(d, p, `${nameOf(d, fromId)} sent you a new task: ${task?.task}`, `/${userById(d, p)?.role}/my-ipcr`);
    }
  }
  for (const p of before.filter((x) => !people.includes(x))) {
    d.ipcrTasks = d.ipcrTasks.filter((t) => !(t.ownerId === p && t.opcrTaskId === opcrTaskId && t.evidence.length === 0));
  }
}

/** Dean picks departments (college) or Head picks staff (office). */
export function setOpcrAssignees(d: State, opcrTaskId: string, assignees: string[], byId: string) {
  const t = d.opcrTasks.find((x) => x.id === opcrTaskId);
  if (!t) return;
  const before = t.assignees;
  t.assignees = assignees;
  const office = officeByCode(d, t.office);
  if (office?.kind === "office") {
    syncPeople(d, opcrTaskId, assignees, before, byId);
  } else {
    for (const dept of assignees.filter((x) => !before.includes(x))) {
      notify(d, d.depts.find((x) => x.code === dept)?.chairId, `${nameOf(d, byId)} sent your department a task: ${t.task}`, "/chair/tasks");
    }
  }
}

/** Chairperson picks faculty for a department task. */
export function setChairAssign(d: State, opcrTaskId: string, dept: string, faculty: string[], byId: string) {
  const key = `${opcrTaskId}|${dept}`;
  const before = d.chairAssign[key] ?? [];
  d.chairAssign[key] = faculty;
  syncPeople(d, opcrTaskId, faculty, before, byId);
}

// ------------------------------------------------------------ Confirm assignments (final for the period)
export const PERIOD_NAME = "1st Half 2027";
export const isLocked = (d: State, key: string) => !!d.locks[key];

/** Save a pick as a draft (nothing is sent yet). */
export function setDraft(d: State, key: string, value: string[]) {
  d.drafts[key] = value;
}

/** OME confirms the APCR assignments. Tasks are sent to the offices and can no longer be changed. */
export function confirmApcr(d: State, byId: string) {
  for (const t of d.apcr.tasks) {
    const v = d.drafts[`apcr|${t.id}`];
    if (v) setDivisions(d, t.id, v);
    delete d.drafts[`apcr|${t.id}`];
  }
  d.locks.apcr = nowISO();
  log(d, `${nameOf(d, byId)} confirmed the APCR assignments (final for ${PERIOD_NAME})`);
  d.offices.forEach((o) => notify(d, o.headId, `The OME confirmed the APCR assignments. Your office OPCR tasks are final for ${PERIOD_NAME}.`, `/${userById(d, o.headId)?.role}/office-opcr`));
}

/** Dean / Head confirms the office OPCR assignments. Then the OME can review the OPCR. */
export function confirmOpcr(d: State, office: string, byId: string) {
  for (const t of d.opcrTasks.filter((x) => x.office === office)) {
    const v = d.drafts[`opcr|${t.id}`];
    if (v) setOpcrAssignees(d, t.id, v, byId);
    delete d.drafts[`opcr|${t.id}`];
  }
  d.locks[`opcr|${office}`] = nowISO();
  log(d, `${nameOf(d, byId)} confirmed the ${office} OPCR assignments`);
  const ome = d.users.find((u) => u.role === "ome")?.id;
  notify(d, ome, `${office} confirmed its OPCR task assignments. It is ready for your review.`, "/ome/review");
}

/** Chairperson confirms the faculty for every department task. */
export function confirmChair(d: State, dept: string, byId: string) {
  const dp = d.depts.find((x) => x.code === dept);
  for (const t of d.opcrTasks.filter((x) => x.assignees.includes(dept))) {
    const key = `chair|${t.id}|${dept}`;
    if (d.drafts[key]) setChairAssign(d, t.id, dept, d.drafts[key], byId);
    delete d.drafts[key];
  }
  d.locks[`chair|${dept}`] = nowISO();
  log(d, `${nameOf(d, byId)} confirmed the ${dept} task assignments`);
  const office = d.offices.find((o) => o.code === dp?.office);
  notify(d, office?.headId, `${nameOf(d, byId)} confirmed the ${dept} task assignments.`);
  notify(d, d.users.find((u) => u.role === "ome")?.id, `${dept} confirmed its faculty task assignments. The IPCRs are ready for your review.`, "/ome/review");
}

// ------------------------------------------------------------ Employee
export function addEvidence(d: State, taskId: string, files: FileRef[]) {
  const t = d.ipcrTasks.find((x) => x.id === taskId);
  if (t) t.evidence.push(...files);
}
export function removeEvidence(d: State, taskId: string, fileId: string) {
  const t = d.ipcrTasks.find((x) => x.id === taskId);
  if (t) t.evidence = t.evidence.filter((f) => f.id !== fileId);
}
export function setDoneNoEvidence(d: State, taskId: string, done: boolean) {
  const t = d.ipcrTasks.find((x) => x.id === taskId);
  if (t) t.done = done;
}
/** The rater's actual (Dean / Head for an IPCR, OVCAA for an OPCR). */
export function setRatedActual(d: State, form: "ipcr" | "opcr", taskId: string, value: string) {
  const t = form === "ipcr" ? d.ipcrTasks.find((x) => x.id === taskId) : d.opcrTasks.find((x) => x.id === taskId);
  if (t) t.ratedActual = value;
}
export function setOpcrActual(d: State, taskId: string, actual: string) {
  const t = d.opcrTasks.find((x) => x.id === taskId);
  if (t) t.actual = actual;
}
export function setActual(d: State, taskId: string, actual: string) {
  const t = d.ipcrTasks.find((x) => x.id === taskId);
  if (t) t.actual = actual;
}
export function submitIpcr(d: State, ownerId: string) {
  let f = d.ipcrForms.find((x) => x.ownerId === ownerId);
  if (!f) { f = { ownerId, status: "open" }; d.ipcrForms.push(f); }
  f.status = "submitted";
  f.submittedAt = nowISO();
  const rater = raterOf(d, ownerId);
  notify(d, rater?.id, `${nameOf(d, ownerId)} submitted the IPCR.`, `/${rater?.role}/grade`);
  log(d, `${nameOf(d, ownerId)} submitted the IPCR`);
}
export function agreeIpcr(d: State, ownerId: string) {
  const f = d.ipcrForms.find((x) => x.ownerId === ownerId);
  if (f) { f.decision = "agreed"; f.decidedAt = nowISO(); }
  log(d, `${nameOf(d, ownerId)} agreed with the IPCR rating`);
}

// ------------------------------------------------------------ Grading
export function setIpcrGrade(d: State, taskId: string, g: Partial<Grade>) {
  const t = d.ipcrTasks.find((x) => x.id === taskId);
  if (t) t.grade = { ...t.grade, ...g };
}
export function submitIpcrGrades(d: State, ownerId: string, byId: string, comment: string) {
  const f = d.ipcrForms.find((x) => x.ownerId === ownerId);
  if (!f) return;
  const regrade = f.status === "graded" || d.appeals.some((a) => a.filedBy === ownerId && a.status === "Re-graded" && !a.decidedAt);
  f.status = "graded";
  f.gradedAt = nowISO();
  f.gradedBy = byId;
  f.comment = comment;
  f.decision = undefined;
  d.appeals.filter((a) => a.filedBy === ownerId && a.status === "Re-graded" && !a.decidedAt).forEach((a) => (a.decidedAt = nowISO()));
  notify(d, ownerId, `${nameOf(d, byId)} ${regrade ? "re-graded" : "graded"} your IPCR. You can agree or appeal within 10 days.`, "/employee/graded");
  log(d, `${nameOf(d, byId)} graded the IPCR of ${nameOf(d, ownerId)}`);
}

export function attachOpcrEvidence(d: State, opcrTaskId: string, files: FileRef[]) {
  const t = d.opcrTasks.find((x) => x.id === opcrTaskId);
  if (!t) return;
  for (const f of files) if (!t.evidence.some((e) => e.id === f.id)) t.evidence.push(f);
}
export function removeOpcrEvidence(d: State, opcrTaskId: string, fileId: string) {
  const t = d.opcrTasks.find((x) => x.id === opcrTaskId);
  if (t) t.evidence = t.evidence.filter((e) => e.id !== fileId);
}
export function submitOpcr(d: State, office: string) {
  let f = d.opcrForms.find((x) => x.office === office);
  if (!f) { f = { office, status: "open" }; d.opcrForms.push(f); }
  f.status = "submitted";
  f.submittedAt = nowISO();
  const checker = checkerOf(d, office);
  notify(d, checker?.id, `${office} submitted its office OPCR.`, `/${checker?.role}/grade`);
  log(d, `${office} submitted its office OPCR`);
}
export function setOpcrGrade(d: State, taskId: string, g: Partial<Grade>) {
  const t = d.opcrTasks.find((x) => x.id === taskId);
  if (t) t.grade = { ...t.grade, ...g };
}
export function submitOpcrGrades(d: State, office: string, byId: string) {
  const f = d.opcrForms.find((x) => x.office === office);
  if (!f) return;
  f.status = "graded";
  f.gradedAt = nowISO();
  f.gradedBy = byId;
  f.decision = undefined;
  d.appeals.filter((a) => a.office === office && a.form === "OPCR" && a.status === "Re-graded" && !a.decidedAt).forEach((a) => (a.decidedAt = nowISO()));
  const headId = officeByCode(d, office)?.headId;
  notify(d, headId, `${nameOf(d, byId)} graded your office OPCR. You can agree or appeal within 10 days.`, `/${userById(d, headId)?.role}/submit-opcr`);
  log(d, `${nameOf(d, byId)} graded the ${office} OPCR`);
}
export function agreeOpcr(d: State, office: string) {
  const f = d.opcrForms.find((x) => x.office === office);
  if (f) { f.decision = "agreed"; f.decidedAt = nowISO(); }
  log(d, `${office} agreed with its OPCR rating`);
}

// ------------------------------------------------------------ Appeals
export function fileAppeal(d: State, p: { form: "IPCR" | "OPCR"; filedBy: string; office: string; taskIds: string[]; reason: string; files: FileRef[] }) {
  const n = d.appeals.length + 1;
  const sentTo = p.form === "IPCR" ? raterOf(d, p.filedBy)?.id : checkerOf(d, p.office)?.id;
  const ap = { id: uid("ap"), no: `AP-2027-${String(n).padStart(3, "0")}`, ...p, filedAt: nowISO(), sentTo: sentTo ?? "", status: "New" as AppealStatus, reminders: [] };
  d.appeals.unshift(ap);
  if (p.form === "IPCR") {
    const f = d.ipcrForms.find((x) => x.ownerId === p.filedBy);
    if (f) { f.decision = "appealed"; f.decidedAt = nowISO(); }
  } else {
    const f = d.opcrForms.find((x) => x.office === p.office);
    if (f) { f.decision = "appealed"; f.decidedAt = nowISO(); }
  }
  const who = p.form === "IPCR" ? nameOf(d, p.filedBy) : p.office;
  const reviewer = userById(d, sentTo);
  notify(d, sentTo, `${who} filed an appeal (${ap.no}).`, `/${reviewer?.role}/appeals`);
  notify(d, ohrmId(d), `${who} filed an appeal (${ap.no}). It was logged and sent to ${reviewer?.name ?? "the reviewer"}.`, "/ohrm/appeals");
  log(d, `${who} filed an appeal (${ap.no})`);
}

export function decideAppeal(d: State, appealId: string, status: AppealStatus, reply: string) {
  const a = d.appeals.find((x) => x.id === appealId);
  if (!a) return;
  a.status = status;
  a.reply = reply;
  if (status === "Kept") a.decidedAt = nowISO();
  if (status === "Re-graded") {
    // reopen the form so the reviewer can change the grades
    if (a.form === "IPCR") {
      const f = d.ipcrForms.find((x) => x.ownerId === a.filedBy);
      if (f) f.status = "submitted";
    } else {
      const f = d.opcrForms.find((x) => x.office === a.office);
      if (f) f.status = "submitted";
    }
  }
  const owner = a.form === "IPCR" ? a.filedBy : officeByCode(d, a.office)?.headId;
  notify(d, owner, status === "Kept" ? `Your appeal ${a.no} was decided: the rating stays.` : `Your appeal ${a.no} was accepted. Your form will be re-graded.`);
  log(d, `${nameOf(d, a.sentTo)} decided ${a.no}: ${status === "Kept" ? "rating kept" : "re-grade"}`);
}
export function remindAppeal(d: State, appealId: string) {
  const a = d.appeals.find((x) => x.id === appealId);
  if (!a) return;
  a.reminders.push(nowISO());
  notify(d, a.sentTo, `Reminder from OHRM: please decide appeal ${a.no}.`, `/${userById(d, a.sentTo)?.role}/appeals`);
}
export function remindOffice(d: State, office: string) {
  notify(d, officeByCode(d, office)?.headId, "Reminder from OHRM: please submit your office OPCR with evidence.");
}

export function markAllRead(d: State, userId: string) {
  d.notices.forEach((n) => { if (n.to === userId) n.read = true; });
}

export { ipcrFormOf, opcrFormOf, ipcrTasksOf };

// ------------------------------------------------------------ OHRM deadlines
const DEADLINE_LABEL = { ipcr: "Final IPCR submission", opcr: "Final OPCR submission", ratings: "Final ratings" } as const;
/** Save one deadline and tell every user about it. */
export function saveDeadline(d: State, key: "ipcr" | "opcr" | "ratings", date: string, remindDays: number, dateText: string) {
  d.deadlines[key] = date;
  d.deadlines[`${key}Rem` as "ipcrRem"] = remindDays;
  for (const u of d.users) {
    if (u.role === "ohrm") continue;
    notify(d, u.id, `OHRM set the deadline for ${DEADLINE_LABEL[key]}: ${dateText}. Reminder ${remindDays} day${remindDays > 1 ? "s" : ""} before.`);
  }
  log(d, `OHRM set the ${DEADLINE_LABEL[key]} deadline to ${dateText}`);
}
