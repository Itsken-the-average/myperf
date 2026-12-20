// Builds the IPCR, OPCR and APCR in the layout of the MSUN template (MSUN-SPMS-4.xlsx,
// sheets IPCRF and OPCRF). Used by the Excel view and the .xlsx download.
import { SECTIONS, type State } from "../data/types";
import { adjectival, avgOf, f2, isGraded, scoreOf, totalOf } from "./rating";
import { fmtDate } from "./format";
import { merge, newGrid, put, height, type Cell, type Grid } from "./sheet";
import { deptByCode, ipcrFormOf, ipcrTasksOf, nameOf, officeByCode, opcrFormOf, opcrTasksOf, peopleOf, raterOf, userById } from "../store/selectors";

const PERIOD = "January to June 2027";
const CHANCELLOR = "ELNOR C. ROA, Ph.D.";
const YELLOW = "FFFF00";
const RATING_IPCR = "8EAADB";
const RATING_OPCR = "9CC2E5";

const B = (v: string | number, more: Partial<Cell> = {}): Cell => ({ v, border: true, wrap: true, ...more });
const H = (v: string, more: Partial<Cell> = {}): Cell => ({ v, bold: true, align: "center", border: true, wrap: true, ...more });
const d = (iso?: string) => (iso ? fmtDate(iso) : "");

// ------------------------------------------------------------------ code numbers
export function ipcrCode(s: State, ownerId: string): string {
  const u = userById(s, ownerId);
  const i = peopleOf(s, u?.office ?? "").findIndex((p) => p.id === ownerId);
  return `MSUN-${u?.office}-IPCR-${String(i + 1).padStart(3, "0")}-2027-REV00`;
}
export const opcrCode = (office: string) => `MSUN-${office}-OPCR-01-2027-REV00`;
export const APCR_CODE = "MSUN-OME-APCR-01-2027-REV00";

/** File name with the code number and the name, e.g. "MSUN-CBIT-IPCR-001-2027-REV00 Juan Dela Cruz.xlsx" */
export const ipcrFile = (s: State, ownerId: string) => `${ipcrCode(s, ownerId)} ${nameOf(s, ownerId).replace(/[^\p{L}\p{N} .-]/gu, "")}.xlsx`;
export const opcrFile = (s: State, office: string) => `${opcrCode(office)} ${officeByCode(s, office)?.name ?? office}.xlsx`;
export const APCR_FILE = `${APCR_CODE} MSU at Naawan.xlsx`;

// ------------------------------------------------------------------ IPCR (sheet IPCRF, columns A–P)
export function ipcrGrid(s: State, ownerId: string, ratings: boolean): Grid {
  const u = userById(s, ownerId)!;
  const office = officeByCode(s, u.office);
  const form = ipcrFormOf(s, ownerId);
  const tasks = ipcrTasksOf(s, ownerId);
  const rater = raterOf(s, ownerId);
  const total = totalOf(tasks);
  const all = tasks.length > 0 && tasks.every((t) => isGraded(t.grade));
  const g = newGrid("IPCR", ipcrCode(s, ownerId), [2.4, 30, 23.6, 23, 14.9, 9.1, 5.1, 21.6, 14, 6, 6, 6, 10, 13.5, 14, 8.6]);

  merge(g, 1, 2, 1, 16, { v: g.code, bold: true, align: "right" });
  merge(g, 2, 2, 2, 16, { v: `Unit : ${office?.name ?? ""}`, align: "center", size: 12 });
  merge(g, 3, 2, 3, 16, { v: "MINDANAO STATE UNIVERSITY AT NAAWAN", align: "center", bold: true });
  merge(g, 5, 2, 5, 16, { v: "INDIVIDUAL PERFORMANCE COMMITMENT AND REVIEW (IPCR)", bold: true, align: "center", size: 12, border: true });
  merge(g, 7, 2, 7, 16, { v: `I, ${u.name.toUpperCase()}, ${u.position}${u.dept ? ` (${u.dept})` : ""} of the ${office?.name}, commit to deliver and agree to be rated on the attainment of the following targets in accordance with the indicated measures for the period ${PERIOD}.`, wrap: true, valign: "top" });
  height(g, 7, 34);
  merge(g, 9, 11, 9, 13, { v: u.name.toUpperCase(), bold: true, underline: true, align: "center" });
  merge(g, 9, 14, 9, 15, { v: d(form.submittedAt), align: "center" });
  merge(g, 10, 11, 10, 13, { v: "Ratee", align: "center" });
  merge(g, 10, 14, 10, 15, { v: "Date", align: "center" });
  merge(g, 12, 2, 12, 7, "Reviewed by:");
  merge(g, 12, 8, 12, 16, "Approved by:");
  merge(g, 13, 2, 13, 4, { v: rater?.name.toUpperCase() ?? "", bold: true, underline: true, align: "center" });
  merge(g, 13, 5, 13, 7, { v: d(form.gradedAt), align: "center" });
  merge(g, 13, 8, 13, 13, { v: CHANCELLOR, bold: true, underline: true, align: "center" });
  merge(g, 13, 14, 13, 16, { v: "", align: "center" });
  merge(g, 14, 2, 14, 4, { v: "Head of Office", align: "center" });
  merge(g, 14, 5, 14, 7, { v: "Date", align: "center" });
  merge(g, 14, 8, 14, 13, { v: "Head of Agency", align: "center" });
  merge(g, 14, 14, 14, 16, { v: "Date", align: "center" });

  // header rows 15–17
  merge(g, 15, 2, 17, 2, H("Major Final Output"));
  merge(g, 15, 3, 17, 3, H("PAP"));
  merge(g, 15, 4, 15, 6, H("Success Indicator (Targets + Measures)"));
  merge(g, 16, 4, 17, 4, H("Measure"));
  merge(g, 16, 5, 17, 6, H("Targets"));
  merge(g, 15, 7, 17, 8, H("Actual Accomplishments"));
  merge(g, 15, 9, 16, 9, H("% Distribution"));
  put(g, 17, 9, H("(g)"));
  merge(g, 15, 10, 15, 13, H("Rating"));
  put(g, 16, 10, H("Q1")); put(g, 16, 11, H("E2")); put(g, 16, 12, H("T3")); put(g, 16, 13, H("A4"));
  put(g, 17, 10, H("(j)")); put(g, 17, 11, H("(k)")); put(g, 17, 12, H("(l)")); put(g, 17, 13, H("(m = ave of j, k, l)", { size: 9 }));
  merge(g, 15, 14, 16, 14, H("Ave. Score")); put(g, 17, 14, H("(n = g x m)"));
  merge(g, 15, 15, 16, 15, H("Remarks")); put(g, 17, 15, H("(o)"));

  let r = 18;
  for (const sec of SECTIONS) {
    merge(g, r, 2, r, 8, { v: sec.label.toUpperCase().replace("FUNCTIONS", "FUNCTION"), bold: true, fill: YELLOW, border: true });
    put(g, r, 9, { v: `${sec.weight}%`, bold: true, fill: YELLOW, border: true, align: "center" });
    for (let c = 10; c <= 15; c++) put(g, r, c, { v: "", fill: YELLOW, border: true });
    r++;
    for (const t of tasks.filter((x) => x.section === sec.key)) {
      put(g, r, 2, B(t.task)); put(g, r, 3, B(t.pap)); put(g, r, 4, B(t.measure));
      merge(g, r, 5, r, 6, B(t.target, { align: "center" }));
      merge(g, r, 7, r, 8, B(t.actual, { align: "center" }));
      put(g, r, 9, B(`${t.weight}%`, { align: "center" }));
      put(g, r, 10, B(ratings ? t.grade.q ?? "" : "", { align: "center" }));
      put(g, r, 11, B(ratings ? t.grade.e ?? "" : "", { align: "center" }));
      put(g, r, 12, B(ratings ? t.grade.t ?? "" : "", { align: "center" }));
      put(g, r, 13, B(ratings ? (avgOf(t.grade) == null ? "" : f2(avgOf(t.grade))) : "", { align: "center" }));
      put(g, r, 14, B(ratings ? (scoreOf(t.grade, t.weight) == null ? "" : f2(scoreOf(t.grade, t.weight))) : "", { align: "center" }));
      put(g, r, 15, B(t.noEvidence && t.evidence.length === 0 ? "No evidence needed" : "", { size: 9 }));
      r++;
    }
  }
  for (let c = 2; c <= 15; c++) put(g, r, c, { v: c === 2 ? "RATING" : "", bold: true, fill: RATING_IPCR, border: true });
  r++;
  merge(g, r, 2, r, 9, B("Total Overall Rating", { bold: true }));
  for (let c = 10; c <= 13; c++) put(g, r, c, B(""));
  put(g, r, 14, B(ratings ? f2(total) : "", { bold: true, align: "center" })); put(g, r, 15, B(""));
  r++;
  merge(g, r, 2, r, 9, B("p. Final Average Rating", { bold: true }));
  for (let c = 10; c <= 13; c++) put(g, r, c, B(""));
  put(g, r, 14, B(ratings && all ? f2(total) : "", { bold: true, align: "center" }));
  put(g, r, 15, B(ratings && all ? adjectival(total) : "", { bold: true, size: 9, align: "center" }));
  r += 2;
  merge(g, r, 2, r, 16, "q. Comments and Recommendations for Development Purposes (please use MSUSPMS Form No. 5 for Faculty Development Plans)");
  r++;
  merge(g, r, 2, r, 16, B(ratings ? form.comment ?? "" : "", { valign: "top" }));
  height(g, r, 34);
  r += 2;
  merge(g, r, 2, r, 3, "Prepared by:"); merge(g, r, 4, r, 5, "Date"); merge(g, r, 6, r, 8, "Finalized with:"); put(g, r, 9, "Date");
  merge(g, r, 11, r, 15, "Approved by:"); put(g, r, 16, "Date");
  r++;
  merge(g, r, 2, r, 3, { v: u.name.toUpperCase(), bold: true, underline: true, align: "center" });
  merge(g, r, 4, r, 5, { v: d(form.submittedAt), align: "center" });
  merge(g, r, 6, r, 8, { v: ratings ? rater?.name.toUpperCase() ?? "" : "", bold: true, underline: true, align: "center" });
  put(g, r, 9, { v: ratings ? d(form.gradedAt) : "", align: "center" });
  merge(g, r, 11, r, 15, { v: CHANCELLOR, bold: true, underline: true, align: "center" });
  r++;
  merge(g, r, 2, r, 3, { v: "Name and Signature of Employee", align: "center", size: 9 });
  merge(g, r, 6, r, 8, { v: "Name and Signature of Immediate Supervisor", align: "center", size: 9 });
  merge(g, r, 11, r, 15, { v: "Head of Office", align: "center", size: 9 });
  return g;
}

// ------------------------------------------------------------------ OPCR / APCR (sheet OPCRF, columns A–N)
interface Row { task: string; pap: string; measure: string; target: string; actual: string; who: string; weight: string; q: string | number; e: string | number; t: string | number; a: string; score: string; remarks: string; section: string }

function opcrLayout(g: Grid, title: string, commit: string, signName: string, signRole: string, signDate: string, rows: Row[], rating: { total: string; adj: string } | null, assessor: string) {
  merge(g, 1, 2, 1, 14, { v: g.code, bold: true, align: "right" });
  merge(g, 2, 2, 2, 14, { v: "Mindanao State University at Naawan", align: "center", bold: true, size: 12 });
  merge(g, 3, 2, 3, 14, { v: "9023 Naawan, Misamis Oriental", align: "center" });
  merge(g, 5, 2, 5, 14, { v: title, bold: true, align: "center", size: 12 });
  merge(g, 7, 2, 7, 14, { v: commit, wrap: true, valign: "top" });
  height(g, 7, 34);
  merge(g, 9, 9, 9, 11, { v: signName.toUpperCase(), bold: true, underline: true, align: "center" });
  merge(g, 9, 13, 9, 14, { v: signDate, align: "center" });
  merge(g, 10, 9, 10, 11, { v: signRole, align: "center" });
  merge(g, 10, 13, 10, 14, { v: "Date", align: "center" });
  merge(g, 12, 2, 12, 14, "Approved by:");
  merge(g, 14, 7, 14, 8, { v: CHANCELLOR, bold: true, underline: true, align: "center" });
  merge(g, 14, 9, 14, 11, { v: "", align: "center" });
  merge(g, 15, 7, 15, 8, { v: "Name and Signature of Head of Agency", align: "center", size: 9 });
  merge(g, 15, 9, 15, 11, { v: "Date", align: "center" });

  merge(g, 17, 2, 19, 2, H("MFO"));
  merge(g, 17, 3, 19, 3, H("PAP"));
  merge(g, 17, 4, 17, 5, H("SUCCESS INDICATORS"));
  merge(g, 18, 4, 19, 4, H("Measure"));
  merge(g, 18, 5, 19, 5, H("Targets"));
  merge(g, 17, 6, 19, 6, H("Actual Accomplishments"));
  merge(g, 17, 7, 19, 7, H("Divisions / individuals Accountable"));
  put(g, 17, 8, H("% Distribution")); merge(g, 18, 8, 19, 8, H("(g)"));
  merge(g, 17, 9, 17, 12, H("Rating"));
  put(g, 18, 9, H("Q1")); put(g, 18, 10, H("E2")); put(g, 18, 11, H("T3"));
  put(g, 19, 9, H("(h)")); put(g, 19, 10, H("(i)")); put(g, 19, 11, H("(j)"));
  merge(g, 18, 12, 19, 12, H("K = ave of h, i, j", { size: 9 }));
  put(g, 17, 13, H("Ave Score")); merge(g, 18, 13, 19, 13, H("(l = g x k)"));
  put(g, 17, 14, H("Remarks")); merge(g, 18, 14, 19, 14, H("(m)"));

  let r = 20;
  for (const sec of SECTIONS) {
    merge(g, r, 2, r, 7, { v: sec.label.toUpperCase().replace("FUNCTIONS", "FUNCTION"), bold: true, fill: YELLOW, border: true });
    put(g, r, 8, { v: `${sec.weight}%`, bold: true, fill: YELLOW, border: true, align: "center" });
    for (let c = 9; c <= 14; c++) put(g, r, c, { v: "", fill: YELLOW, border: true });
    r++;
    for (const x of rows.filter((y) => y.section === sec.key)) {
      put(g, r, 2, B(x.task)); put(g, r, 3, B(x.pap)); put(g, r, 4, B(x.measure)); put(g, r, 5, B(x.target, { align: "center" }));
      put(g, r, 6, B(x.actual)); put(g, r, 7, B(x.who)); put(g, r, 8, B(x.weight, { align: "center" }));
      put(g, r, 9, B(x.q, { align: "center" })); put(g, r, 10, B(x.e, { align: "center" })); put(g, r, 11, B(x.t, { align: "center" }));
      put(g, r, 12, B(x.a, { align: "center" })); put(g, r, 13, B(x.score, { align: "center" })); put(g, r, 14, B(x.remarks));
      r++;
    }
  }
  if (rating) {
    for (let c = 2; c <= 14; c++) put(g, r, c, { v: c === 2 ? "RATING" : "", bold: true, fill: RATING_OPCR, border: true });
    r++;
    merge(g, r, 2, r, 7, B("Total Overall Rating", { bold: true }));
    for (let c = 8; c <= 12; c++) put(g, r, c, B(""));
    put(g, r, 13, B(rating.total, { bold: true, align: "center" })); put(g, r, 14, B(""));
    r++;
    merge(g, r, 2, r, 12, B("Final Average Rating", { bold: true }));
    put(g, r, 13, B(rating.total, { bold: true, align: "center" })); put(g, r, 14, B(""));
    r++;
    merge(g, r, 2, r, 12, B("Adjectival Rating", { bold: true }));
    merge(g, r, 13, r, 14, B(rating.adj, { bold: true, align: "center" }));
    r += 2;
    merge(g, r, 2, r, 14, "Assessed by:");
    r += 3;
    merge(g, r, 2, r, 3, { v: assessor.toUpperCase(), bold: true, underline: true, align: "center" });
    merge(g, r, 4, r, 7, { v: "________________________", align: "center" });
    merge(g, r, 8, r, 14, { v: CHANCELLOR, bold: true, underline: true, align: "center" });
    r++;
    merge(g, r, 2, r, 3, { v: "Vice Chancellor for Academic Affairs", align: "center", size: 9 });
    merge(g, r, 4, r, 7, { v: "PMT Chair", align: "center", size: 9 });
    merge(g, r, 8, r, 14, { v: "Chancellor II", align: "center", size: 9 });
    r++;
    merge(g, r, 2, r, 3, { v: "Date:", align: "center", size: 9 });
    merge(g, r, 4, r, 7, { v: "Date:", align: "center", size: 9 });
    merge(g, r, 8, r, 14, { v: "Date:", align: "center", size: 9 });
  }
  return r;
}

const OPCR_WIDTHS = [2.4, 26, 19.8, 21.9, 14, 18, 23, 13, 6, 6, 6, 10, 11, 15];

export function opcrGrid(s: State, officeCode: string, ratings: boolean): Grid {
  const office = officeByCode(s, officeCode)!;
  const head = userById(s, office.headId);
  const form = opcrFormOf(s, officeCode);
  const tasks = opcrTasksOf(s, officeCode);
  const assessor = s.users.find((u) => u.role === "ovcaa");
  const who = (ids: string[]) => ids.map((x) => (office.kind === "college" ? deptByCode(s, x)?.code ?? x : nameOf(s, x))).join(", ");
  const rows: Row[] = tasks.map((t) => ({
    section: t.section, task: t.task, pap: s.apcr.tasks.find((a) => a.id === t.apcrId)?.pap ?? "", measure: t.measure, target: t.target,
    actual: t.evidence.length ? `${t.evidence.length} evidence file(s)` : "", who: who(t.assignees), weight: `${t.weight}%`,
    q: ratings ? t.grade.q ?? "" : "", e: ratings ? t.grade.e ?? "" : "", t: ratings ? t.grade.t ?? "" : "",
    a: ratings && avgOf(t.grade) != null ? f2(avgOf(t.grade)) : "", score: ratings && scoreOf(t.grade, t.weight) != null ? f2(scoreOf(t.grade, t.weight)) : "", remarks: "",
  }));
  const g = newGrid("OPCR", opcrCode(officeCode), OPCR_WIDTHS);
  const role = office.kind === "college" ? "Dean" : "Head of Office";
  const total = totalOf(tasks);
  opcrLayout(g, "OFFICE PERFORMANCE COMMITMENT AND REVIEW (OPCR)",
    `I, ${head?.name.toUpperCase()}, ${role} of the ${office.name}, commit to deliver and agree to be rated on the attainment of the following targets in accordance with the indicated measures for the period ${PERIOD}.`,
    head?.name ?? "", role, d(form.submittedAt), rows, ratings ? { total: f2(total), adj: adjectival(total) } : { total: "", adj: "" }, assessor?.name ?? "");
  return g;
}

export function apcrGrid(s: State): Grid {
  const ome = s.users.find((u) => u.role === "ome");
  const rows: Row[] = s.apcr.tasks.map((t) => ({
    section: t.section, task: t.mfo, pap: t.pap, measure: t.measure, target: t.target, actual: "", who: t.divisions.join(", "),
    weight: "", q: "", e: "", t: "", a: "", score: "", remarks: "",
  }));
  const g = newGrid("APCR", APCR_CODE, OPCR_WIDTHS);
  let r = opcrLayout(g, "AGENCY PERFORMANCE COMMITMENT AND REVIEW (APCR)",
    `MINDANAO STATE UNIVERSITY AT NAAWAN commits to deliver and agree to be rated on the attainment of the following targets in accordance with the indicated measures for the period ${PERIOD}.`,
    ome?.name ?? "", "Director, Office of Monitoring and Evaluation", d(s.apcr.approvedAt), rows, null, "");
  merge(g, r, 2, r, 14, { v: "IV. COMPETENCIES", bold: true, fill: YELLOW, border: true });
  r++;
  merge(g, r, 2, r, 3, H("Competency")); merge(g, r, 4, r, 14, H("Behavioral indicator"));
  r++;
  for (const c of s.apcr.competencies) {
    merge(g, r, 2, r, 3, B(c.name)); merge(g, r, 4, r, 14, B(c.indicator));
    r++;
  }
  return g;
}
