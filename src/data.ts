// Sample (mock) data for the prototype. It follows the SRS and the Figma screens.
// All names are FICTIONAL sample people. Passwords are demo values only.
import type { IpcrRow, Notice, OpcrRow, Role, User } from "./types";

export const PERIOD = "July to December 2026";

export const users: User[] = [
  { employeeId: "20240001", password: "faculty123", name: "Juan Dela Cruz", short: "Juan Dela Cruz", subtitle: "Instructor I · Office A", initials: "JD", role: "Faculty", office: "Office A", email: "juan.delacruz@msunaawan.edu.ph" },
  { employeeId: "20249005", password: "dean123", name: "Dean of Office A", short: "Dean, Office A", subtitle: "Head of Office", initials: "DA", role: "Dean", office: "Office A", email: "dean.officea@msunaawan.edu.ph" },
  { employeeId: "20249001", password: "ohrm123", name: "OHRM Administrator", short: "OHRM", subtitle: "Admin", initials: "OH", role: "OHRM", office: "OHRM", email: "ohrm@msunaawan.edu.ph" },
  { employeeId: "20249002", password: "ome123", name: "OME Staff", short: "OME Staff", subtitle: "M&E Office", initials: "OM", role: "OME", office: "OME", email: "ome@msunaawan.edu.ph" },
  { employeeId: "20249003", password: "pmt123", name: "PMT Chair", short: "PMT Chair", subtitle: "VCSAS", initials: "PC", role: "PMT", office: "OVCSAS", email: "pmt@msunaawan.edu.ph" },
  { employeeId: "20249004", password: "chancellor123", name: "University Chancellor", short: "Chancellor", subtitle: "University Chancellor II", initials: "UC", role: "Chancellor", office: "Office of the Chancellor", email: "chancellor@msunaawan.edu.ph" },
];

export const findUser = (id: string) => users.find((u) => u.employeeId === id.trim());

export const roleLabel: Record<Role, string> = {
  OHRM: "OHRM (Administrator)", OME: "Office of Monitoring and Evaluation", PMT: "Performance Management Team",
  Chancellor: "University Chancellor", Dean: "Dean / Head of Office", Faculty: "Faculty / Employee",
};

const G1 = "1. ADVANCE AND HIGHER EDUCATION";
const G2 = "2. RESEARCH, EXTENSION, INNOVATION AND GLOBAL ENGAGEMENT";
const G3 = "3. GOVERNANCE AND ENTERPRISE";

/** Office A OPCR rows (approved). Strategic 40%, Core 40%, Support 20%. */
export const officeAOpcr: OpcrRow[] = [
  { id: "o1", section: "Strategic", group: G1, code: "G.1", mfo: "Updated instructional materials", measure: "Syllabi updated", pap: "Syllabus revision", target: 40, weight: 15, accountable: "All faculty" },
  { id: "o2", section: "Strategic", group: G2, code: "R.2", mfo: "Research outputs", measure: "Papers submitted", pap: "Faculty research", target: 12, weight: 10, accountable: "Open to faculty" },
  { id: "o3", section: "Strategic", group: G2, code: "R.4", mfo: "Extension programs", measure: "Activities conducted", pap: "Community extension", target: 4, weight: 5, accountable: "MSantos, CMendoza" },
  { id: "o4", section: "Strategic", group: G3, code: "G.20", mfo: "Institutionalizing ISO 9001:2015", measure: "% of process documented", pap: "QMS compliance", target: 100, weight: 10, accountable: "All personnel" },
  { id: "o5", section: "Core", code: "INS.1", mfo: "Instruction", measure: "Classes with grades in", pap: "Classes handled", target: 240, weight: 20, accountable: "All faculty" },
  { id: "o6", section: "Core", code: "INS.2", mfo: "Student advising", measure: "Advisees consulted", pap: "Academic advising", target: 600, weight: 15, accountable: "All faculty" },
  { id: "o7", section: "Core", code: "ADM.1", mfo: "Office reports", measure: "Reports submitted", pap: "Monthly reports", target: 12, weight: 5, accountable: "ARReyes" },
  { id: "o8", section: "Support", code: "G.12", mfo: "DRRM-ready campus", measure: "Drills participated", pap: "Earthquake drill", target: 2, weight: 20, accountable: "All personnel" },
];

/** OPCR draft the OME is still entering for Office D (starts empty). */
export const emptyOpcr: OpcrRow[] = [];

const R = (q: number | null, e: number | null, t: number | null) => ({ q, e, t });
const none = R(null, null, null);

/** Juan Dela Cruz's IPCR, cascaded from the Office A OPCR. */
export const juanIpcr: IpcrRow[] = [
  { id: "i1", section: "Strategic", group: G1, code: "G.1", mfo: "Updated instructional materials", sub: "Syllabus revision", measure: "Syllabi updated", target: 4, weight: 15, source: "From OPCR", result: 4, files: 2, self: R(5, 5, 4), dean: none },
  { id: "i2", section: "Strategic", group: G2, code: "R.2", mfo: "Research outputs", sub: "Faculty research", measure: "Papers submitted", target: 2, weight: 15, source: "You chose", result: 1, files: 1, self: R(4, 4, 5), dean: none },
  { id: "i3", section: "Strategic", group: G3, code: "G.20", mfo: "Institutionalizing ISO 9001:2015", sub: "QMS compliance", measure: "% of process documented", target: 100, weight: 10, source: "From OPCR", result: 100, files: 1, self: R(4, 4, 4), dean: none },
  { id: "i4", section: "Core", code: "INS.1", mfo: "Instruction", sub: "Classes handled", measure: "Classes with grades in", target: 6, weight: 25, source: "From OPCR", result: 6, files: 1, self: R(5, 5, 4), dean: none },
  { id: "i5", section: "Core", code: "INS.2", mfo: "Student advising", sub: "Academic advising", measure: "Advisees consulted", target: 20, weight: 15, source: "From OPCR", result: 22, files: 1, self: R(5, 4, 5), dean: none },
  { id: "i6", section: "Support", code: "G.32", mfo: "Gender audit", sub: "GAD orientation", measure: "Orientations attended", target: 1, weight: 10, source: "Added by Dean", result: null, files: 0, self: none, dean: none },
  { id: "i7", section: "Support", code: "G.12", mfo: "DRRM-ready campus", sub: "Earthquake drill", measure: "Drills participated", target: 1, weight: 10, source: "From OPCR", result: null, files: 0, self: none, dean: none },
];

/** The Dean's ratings used for the sample "released" rating of 4.27. */
export const juanDeanRatings: Record<string, [number, number, number]> = {
  i1: [5, 4, 4], i2: [4, 4, 5], i3: [4, 4, 4], i4: [5, 4, 4], i5: [4, 4, 5], i6: [4, 4, 4], i7: [4, 4, 5],
};

export interface Person { id: string; name: string; initials: string; position: string; office: string }

export const officeAStaff: Person[] = [
  { id: "20240001", name: "Juan Dela Cruz", initials: "JD", position: "Instructor I", office: "Office A" },
  { id: "20240061", name: "Lea Gomez", initials: "LG", position: "Instructor II", office: "Office A" },
  { id: "20240063", name: "Rafael Uy", initials: "RU", position: "Assistant Professor I", office: "Office A" },
  { id: "20240066", name: "Nora Villena", initials: "NV", position: "Instructor I", office: "Office A" },
  { id: "20240068", name: "Ivan Castro", initials: "IC", position: "Instructor III", office: "Office A" },
  { id: "20240070", name: "Tess Morales", initials: "TM", position: "Administrative Assistant I", office: "Office A" },
  { id: "20240011", name: "Mark Villanueva", initials: "MV", position: "Instructor II", office: "Office A" },
];

export interface Submission { id: string; name: string; initials: string; office: string; submitted: string | null; status: "On time" | "Late" | "Not submitted" }

export const submissions: Submission[] = [
  { id: "20240001", name: "Juan Dela Cruz", initials: "JD", office: "Office A", submitted: "Jan 9", status: "On time" },
  { id: "20240002", name: "Maria Santos", initials: "MS", office: "Office A", submitted: "Jan 12", status: "Late" },
  { id: "20240003", name: "Jose Reyes", initials: "JR", office: "Office B", submitted: "Jan 8", status: "On time" },
  { id: "20240004", name: "Ana Garcia", initials: "AG", office: "Office B", submitted: null, status: "Not submitted" },
  { id: "20240005", name: "Pedro Cruz", initials: "PC", office: "Office C", submitted: "Jan 10", status: "On time" },
  { id: "20240006", name: "Liza Ramos", initials: "LR", office: "Office D", submitted: null, status: "Not submitted" },
  { id: "20240014", name: "Carlo Mendoza", initials: "CM", office: "Office A", submitted: "Jan 11", status: "Late" },
  { id: "20240041", name: "Lorna Bacus", initials: "LB", office: "Office D", submitted: "Jan 6", status: "On time" },
];

export interface Flagged { id: string; name: string; initials: string; office: string; issue: string; detail: string; submitted: string; late: boolean }

export const flaggedItems: Flagged[] = [
  { id: "20240002", name: "Maria Santos", initials: "MS", office: "Office A", issue: "Accomplishment and rating blank", detail: "R.2 Research outputs · 2 issues", submitted: "Jan 11", late: true },
  { id: "20240005", name: "Pedro Cruz", initials: "PC", office: "Office C", issue: "Weights add up to 95%", detail: "Should add up to 100%", submitted: "Jan 10", late: false },
  { id: "20240003", name: "Jose Reyes", initials: "JR", office: "Office B", issue: "Accomplishment marked N/A", detail: "INS.2 Student advising", submitted: "Jan 8", late: false },
  { id: "20240014", name: "Carlo Mendoza", initials: "CM", office: "Office A", issue: "Not signed by the Dean", detail: "Reviewed by: blank", submitted: "Jan 11", late: true },
  { id: "20240031", name: "Rosa Villanueva", initials: "RV", office: "Office D", issue: "Support function is 25%", detail: "Should be 40% / 40% / 20%", submitted: "Jan 11", late: true },
  { id: "20240041", name: "Lorna Bacus", initials: "LB", office: "Office D", issue: "Target is different from the OPCR", detail: "G.1 · OPCR says 4, IPCR says 3", submitted: "Jan 6", late: false },
];

export interface Appeal { id: string; name: string; initials: string; office: string; type: "Rating appeal" | "Late submission"; detail: string; note: string; filed: string; stage: "OHRM" | "PMT" | "Decided"; decision?: string }

export const appeals: Appeal[] = [
  { id: "20240014", name: "Carlo Mendoza", initials: "CM", office: "Office A", type: "Rating appeal", detail: "Rating 2.80 · Unsatisfactory", note: "Asks to review T for INS.1 Instruction", filed: "Feb 9", stage: "OHRM" },
  { id: "20240031", name: "Rosa Villanueva", initials: "RV", office: "Office D", type: "Rating appeal", detail: "Rating 3.85 · Satisfactory", note: "Asks to review Q for G.20 ISO 9001", filed: "Feb 10", stage: "OHRM" },
  { id: "20240036", name: "Ben Tolentino", initials: "BT", office: "Office B", type: "Late submission", detail: "Submitted Jan 11 · 1 day late", note: "Reason: approved sick leave", filed: "Feb 8", stage: "OHRM" },
  { id: "20240047", name: "Paolo Lim", initials: "PL", office: "Office C", type: "Late submission", detail: "Submitted Jan 11 · 1 day late", note: "Reason: official travel", filed: "Feb 8", stage: "OHRM" },
  { id: "20240038", name: "Iris Navarro", initials: "IN", office: "Office C", type: "Late submission", detail: "Submitted Jan 11 · 1 day late", note: "Reason: campus power outage", filed: "Feb 9", stage: "OHRM" },
  { id: "20240025", name: "Elena Cruz", initials: "EC", office: "Office B", type: "Rating appeal", detail: "Rating 3.60 · Satisfactory", note: "Asks to review E for R.2 Research outputs", filed: "Feb 7", stage: "Decided", decision: "Denied · rating stays" },
];

export interface OfficeRating { office: string; code: string; officeRating: number; ipcrAverage: number; rated: number; validated: boolean; approved: boolean }

export const officeRatings: OfficeRating[] = [
  { office: "Office A", code: "MSUN-OFA-OPCR-01-2026-REV00", officeRating: 4.5, ipcrAverage: 4.38, rated: 30, validated: true, approved: false },
  { office: "Office B", code: "MSUN-OFB-OPCR-01-2026-REV00", officeRating: 4.4, ipcrAverage: 4.21, rated: 26, validated: true, approved: false },
  { office: "Office C", code: "MSUN-OFC-OPCR-01-2026-REV00", officeRating: 4.4, ipcrAverage: 4.31, rated: 22, validated: false, approved: false },
  { office: "Office D", code: "MSUN-OFD-OPCR-01-2026-REV00", officeRating: 4.3, ipcrAverage: 4.12, rated: 28, validated: false, approved: false },
];

export interface Performer { rank: number; name: string; initials: string; office: string; position: string; rating: number; teaching: boolean; late?: boolean }

export const performers: Performer[] = [
  { rank: 1, name: "Pedro Cruz", initials: "PC", office: "Office C", position: "Associate Professor I", rating: 4.8, teaching: true },
  { rank: 2, name: "Lorna Bacus", initials: "LB", office: "Office D", position: "Associate Professor II", rating: 4.78, teaching: true },
  { rank: 3, name: "Ramil Santos", initials: "RS", office: "Office D", position: "Assistant Professor III", rating: 4.62, teaching: true },
  { rank: 4, name: "Nina Flores", initials: "NF", office: "Office C", position: "Instructor III", rating: 4.4, teaching: true },
  { rank: 5, name: "Jose Reyes", initials: "JR", office: "Office B", position: "Assistant Professor I", rating: 4.33, teaching: true },
  { rank: 6, name: "Juan Dela Cruz", initials: "JD", office: "Office A", position: "Instructor I", rating: 4.27, teaching: true },
  { rank: 7, name: "Paolo Lim", initials: "PL", office: "Office C", position: "Instructor II", rating: 4.2, teaching: true, late: true },
  { rank: 8, name: "Ben Tolentino", initials: "BT", office: "Office B", position: "Instructor I", rating: 4.15, teaching: true, late: true },
  { rank: 1, name: "Grace Lim", initials: "GL", office: "OHRM", position: "Administrative Officer IV", rating: 4.6, teaching: false },
  { rank: 2, name: "Tess Morales", initials: "TM", office: "Office A", position: "Administrative Assistant I", rating: 4.35, teaching: false },
  { rank: 3, name: "Arnel Reyes", initials: "AR", office: "Office A", position: "Administrative Aide III", rating: 4.1, teaching: false },
];

export const officeSubmissionChart = [
  { office: "Office A", submitted: 36, notYet: 4, label: "On track 90%", ok: true },
  { office: "Office B", submitted: 30, notYet: 10, label: "On track 75%", ok: true },
  { office: "Office C", submitted: 22, notYet: 18, label: "Behind 55%", ok: false },
  { office: "Office D", submitted: 18, notYet: 22, label: "Behind 45%", ok: false },
];

const n = (id: string, title: string, detail: string, date: string, icon: string, read = true): Notice => ({ id, title, detail, date, icon, read });

export const notices: Record<Role, Notice[]> = {
  Faculty: [
    n("f1", "Your IPCR is ready for review", "Prepared by your Dean from the OPCR", "Jul 24", "file", false),
    n("f2", "Your Dean approved your task", "R.2 Research outputs joins your IPCR", "Jul 18", "hand"),
    n("f3", "Office A's OPCR is approved", "Read it and choose a task if you want one", "Jul 15", "file"),
  ],
  Dean: [
    n("d1", "Juan Dela Cruz asked to change a target", "R.2 Research outputs · 2 → 1 paper", "Jul 25", "pencil", false),
    n("d2", "Lea Gomez chose an open task", "R.2 Research outputs", "Jul 24", "hand", false),
    n("d3", "Ivan Castro asked to change a target", "INS.2 Student advising · 20 → 15 advisees", "Jul 24", "pencil", false),
    n("d4", "Office A OPCR is approved", "Approved by the University Chancellor", "Jul 15", "file"),
  ],
  OHRM: [
    n("h1", "3 late submission reasons to check", "Ben Tolentino, Paolo Lim, Iris Navarro", "Feb 9", "clock", false),
    n("h2", "2 rating appeals filed", "Carlo Mendoza and Rosa Villanueva", "Feb 10", "gavel"),
    n("h3", "The OME sent the final office ratings", "Office A 4.50 · Office B 4.40", "Jan 26", "gauge"),
  ],
  OME: [
    n("m1", "Office C sent its accomplishments", "Ready for your assessment", "Jan 20", "inbox", false),
    n("m2", "Office B accepted its office rating", "4.40 is final", "Jan 18", "check"),
    n("m3", "The Dean of Office A sent the OPCR back", "R.2 target raised to 12 papers", "Jun 24", "undo"),
    n("m4", "OPCR template released by the OHRM", "Enter each office's OPCR draft from the APCR", "Jun 15", "file"),
  ],
  PMT: [
    n("p1", "The OHRM forwarded Rosa Villanueva's appeal", "Office D · decide by March 12", "Feb 12", "gavel", false),
    n("p2", "The OHRM forwarded Carlo Mendoza's appeal", "Office A · decide by March 10", "Feb 10", "gavel"),
    n("p3", "Office A and Office B OPCRs are ready for review", "Agreed by their Deans", "Jul 1", "file"),
  ],
  Chancellor: [
    n("c1", "The PMT sent the top performers list", "11 names · for the PRAISE awards", "Mar 10", "trophy", false),
    n("c2", "The OHRM released the first semester ratings", "4 offices · 106 employees rated", "Feb 5", "chart"),
    n("c3", "The PMT recommended the Office A and Office B OPCRs", "Reviewed on July 8", "Jul 8", "file"),
  ],
};
