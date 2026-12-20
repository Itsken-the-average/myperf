// All the data shapes used by MyPerf (mock data, no backend yet).

export type Role = "ohrm" | "ome" | "dean" | "head" | "chair" | "employee" | "ovcaa";
export type Section = "Strategic" | "Core" | "Support";
export const SECTIONS: { key: Section; label: string; weight: number }[] = [
  { key: "Strategic", label: "I. Strategic Priorities", weight: 40 },
  { key: "Core", label: "II. Core Functions", weight: 40 },
  { key: "Support", label: "III. Support Functions", weight: 20 },
];

export interface User {
  id: string;
  empId: string;
  password: string;
  name: string;        // full name, e.g. "Juan Dela Cruz"
  last: string;        // last name only, for the profile card
  initials: string;
  role: Role;
  office?: string;     // office code, e.g. "CBIT"
  dept?: string;       // department code, e.g. "BSIT"
  position: string;    // e.g. "Faculty"
  email?: string;      // campus email, ends with @msunaawan.edu.ph (for password reset codes)
}

/** An employee in the campus HR list. OHRM finds them by employee ID to make a MyPerf account. */
export interface DirEntry { empId: string; name: string; position: string; office: string; dept?: string; email: string }

export interface Office {
  code: string;
  name: string;
  kind: "college" | "office"; // college = has departments and chairpersons
  headId: string;
  checker: "ovcaa"; // the OVCAA grades every office's OPCR
}

export interface Dept {
  code: string;
  name: string;
  office: string;
  chairId: string;
}

export interface FileRef {
  id: string;
  name: string;
  size: string;
  uploadedAt: string; // ISO time, set by MyPerf (cannot be edited)
  by: string;         // user id
}

export interface Grade {
  q: number | null;
  e: number | null;
  t: number | null;
}

export interface ApcrTask {
  id: string;
  section: Section;
  mfo: string;
  pap: string;
  measure: string;
  target: string;
  divisions: string[]; // office codes, chosen after the APCR is approved
}

export interface Competency {
  id: string;
  name: string;
  indicator: string;
}

export interface OpcrTask {
  id: string;
  office: string;
  apcrId?: string;
  section: Section;
  task: string;
  measure: string;
  target: string;
  deadline: string;    // yyyy-mm-dd
  weight: number;      // percent
  assignees: string[]; // college: department codes; office: staff user ids
  evidence: FileRef[]; // own uploads + files attached from employees' IPCRs
  actual?: string;     // actual accomplishment, typed by the Dean / Head (the ratee of the OPCR)
  ratedActual?: string; // actual entered by the OVCAA when rating (checked against the evidence)
  grade: Grade;        // given by the OVCAA
}

export interface IpcrTask {
  id: string;
  ownerId: string;
  opcrTaskId?: string;
  section: Section;
  task: string;
  pap: string;
  measure: string;
  target: string;
  actual: string;
  ratedActual?: string; // actual entered by the Dean / Head when rating (checked against the evidence)
  deadline: string;
  weight: number;
  fromId: string;        // who sent the task (chairperson or head)
  noEvidence: boolean;   // task can be marked done without a file
  done: boolean;         // only used when noEvidence is true
  evidence: FileRef[];
  grade: Grade;          // given by the Dean / Head
}

export type FormStatus = "open" | "submitted" | "graded";

export interface IpcrForm {
  ownerId: string;
  status: FormStatus;
  approvedByOme?: string;  // date the OME approved the targets
  submittedAt?: string;
  gradedAt?: string;
  gradedBy?: string;
  comment?: string;
  decision?: "agreed" | "appealed";
  decidedAt?: string;
}

export interface OpcrForm {
  office: string;
  status: FormStatus;
  approvedByOme?: string;
  submittedAt?: string;
  gradedAt?: string;
  gradedBy?: string;
  decision?: "agreed" | "appealed";
  decidedAt?: string;
}

export type AppealStatus = "New" | "Reviewing" | "Kept" | "Re-graded";

export interface Appeal {
  id: string;
  no: string;              // AP-2027-001
  form: "IPCR" | "OPCR";
  filedBy: string;         // user id
  office: string;
  taskIds: string[];
  reason: string;
  files: FileRef[];
  filedAt: string;
  sentTo: string;          // user id of the reviewer (Dean, Head, OVCAA)
  status: AppealStatus;
  reply?: string;
  decidedAt?: string;
  reminders: string[];     // times OHRM sent a reminder
}

export interface Notice {
  id: string;
  to: string;   // user id
  text: string;
  at: string;
  read: boolean;
  link?: string;
}

export interface Activity {
  id: string;
  text: string;
  at: string;
}

export interface Deadlines {
  period: "1st" | "2nd";
  ipcr: string;
  opcr: string;
  ratings: string;
  ipcrRem: number;
  opcrRem: number;
  ratingsRem: number;
  lockAfter: boolean;
  reminders: boolean;
  lateWithReason: boolean;
}

export interface ApcrDoc { status: "draft" | "submitted" | "approved"; approvedAt?: string; period?: string; tasks: ApcrTask[]; competencies: Competency[] }

export interface TemplateFile {
  file?: string;
  size?: string;
  uploadedAt?: string;
  released?: string;
  prev?: { file?: string; size?: string; uploadedAt?: string }; // the file before the last upload (for Cancel)
  sheets?: string[];   // sheet names found in the file
  check?: "ok" | "missing" | "unknown"; // template check result
  missing?: string[];  // required sheets not found
}

export interface State {
  users: User[];
  offices: Office[];
  depts: Dept[];
  apcr: ApcrDoc;
  // A new APCR the OME is making for the next period (starts with one empty row per section)
  apcrNext?: ApcrDoc;
  opcrTasks: OpcrTask[];
  chairAssign: Record<string, string[]>; // key `${opcrTaskId}|${dept}` -> faculty user ids
  // Assigning is saved as a draft first. Nothing is sent until it is confirmed.
  // keys: `apcr|${apcrTaskId}`, `opcr|${opcrTaskId}`, `chair|${opcrTaskId}|${dept}` -> picked codes / user ids
  drafts: Record<string, string[]>;
  // Confirmed (final) assignments for the rating period. keys: "apcr", `opcr|${office}`, `chair|${dept}` -> date confirmed
  locks: Record<string, string>;
  ipcrTasks: IpcrTask[];
  ipcrForms: IpcrForm[];
  opcrForms: OpcrForm[];
  appeals: Appeal[];
  notices: Notice[];
  activity: Activity[];
  deadlines: Deadlines;
  templates: { opcr: TemplateFile; ipcr: TemplateFile };
  directory: DirEntry[];
}
