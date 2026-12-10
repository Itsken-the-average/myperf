// Shared data types. Names follow the SRS and the MSUN OPCR/IPCR forms.

export type Role = "OHRM" | "OME" | "PMT" | "Chancellor" | "Dean" | "Faculty";

export interface User {
  employeeId: string;   // login uses the employee ID
  password: string;     // DEMO ONLY: a fake sample password
  name: string;
  short: string;        // name shown in the sidebar card
  subtitle: string;     // position line in the sidebar card
  initials: string;
  role: Role;
  office: string;
  email: string;
}

export type Section = "Strategic" | "Core" | "Support";

/** One row of an OPCR (office targets). */
export interface OpcrRow {
  id: string;
  section: Section;
  group?: string;       // strategic sub-group, e.g. "1. ADVANCE AND HIGHER EDUCATION"
  code: string;         // e.g. "G.1"
  mfo: string;          // e.g. "Updated instructional materials"
  measure: string;      // e.g. "Syllabi updated"
  pap: string;          // e.g. "Syllabus revision"
  target: number | null;
  weight: number;       // % distribution
  accountable: string;  // e.g. "All faculty", "Open to faculty", "MSantos, CMendoza"
  edited?: boolean;     // changed by the Dean (shown to the OME)
}

export type Source = "From OPCR" | "You chose" | "Added by Dean";

export interface Rating { q: number | null; e: number | null; t: number | null }

/** One row of an IPCR (individual targets, results and ratings). */
export interface IpcrRow {
  id: string;
  section: Section;
  group?: string;
  code: string;
  mfo: string;
  sub: string;          // short PAP line under the title
  measure: string;
  target: number;
  weight: number;
  source: Source;
  result: number | null;   // actual accomplishment
  files: number;           // evidence files attached
  self: Rating;            // employee self-rating
  dean: Rating;            // Dean's final rating
}

export type IpcrStatus =
  | "For your review"
  | "Change requested"
  | "Agreed"
  | "Submitted"
  | "Sent to the OHRM"
  | "Validated"
  | "Released";

export interface Notice { id: string; title: string; detail: string; date: string; icon: string; read: boolean }
