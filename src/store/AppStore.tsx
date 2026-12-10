// One shared store for the whole prototype (no backend, mock data only).
// Pages read `state` and change it with `update(draft => { ... })`.
// State is saved in sessionStorage so a refresh, or logging in as another
// role in the same tab, keeps the demo story going.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as D from "../data";
import type { IpcrRow, IpcrStatus, Notice, OpcrRow, Rating, Role } from "../types";

export type OpcrStage = "Not started" | "OME draft" | "Dean review" | "OME check" | "PMT review" | "Chancellor approval" | "Approved";

export interface OfficeOpcr { office: string; code: string; stage: OpcrStage; rows: OpcrRow[]; lastSaved: string; budget: number; editedRows: number }

export interface ChangeRequest {
  id: string; empId: string; name: string; initials: string;
  type: "Target change" | "Task pick"; title: string; detail: string; sent: string;
  status: "pending" | "accepted" | "declined"; rowId?: string; newTarget?: number; reason?: string;
}

export interface AppState {
  ipcrStatus: IpcrStatus;
  ipcrVersion: number;
  ipcrRows: IpcrRow[];
  ipcrSubmittedOn?: string;
  deanFeedback: string;
  requests: ChangeRequest[];
  cascade: Record<string, "Not prepared" | "Waiting for faculty" | "Agreed">;
  rateQueue: { id: string; submitted: string; self: number; sent: boolean }[];
  otherRatings: Record<string, Record<string, Rating>>;
  opcrs: OfficeOpcr[];
  deadlines: { opcrLock: string | null; ipcrSemester: string; ipcrDate: string | null; ipcrPosted: boolean };
  templates: { opcr: string | null; ipcr: string | null; released: boolean };
  reminded: string[];
  flagged: Record<string, "To review" | "Sent back" | "Completed">;
  appeals: D.Appeal[];
  officeRatings: D.OfficeRating[];
  assessments: { office: string; status: "To assess" | "For comments" | "Final" | "Not in yet"; rows: number; inOn: string; rating: number | null }[];
  pmtValidated: string[];
  topSentToChancellor: boolean;
  topApproved: boolean;
  notices: Record<Role, Notice[]>;
}

const seed = (): AppState => ({
  ipcrStatus: "For your review",
  ipcrVersion: 0,
  ipcrRows: structuredClone(D.juanIpcr),
  deanFeedback: "",
  requests: [
    { id: "q2", empId: "20240061", name: "Lea Gomez", initials: "LG", type: "Task pick", title: "R.2 Research outputs", detail: "Open task · office target 12", sent: "Jul 24", status: "pending" },
    { id: "q3", empId: "20240068", name: "Ivan Castro", initials: "IC", type: "Target change", title: "INS.2 Student advising", detail: "Target 20 → 15 advisees", sent: "Jul 24", status: "pending" },
  ],
  cascade: { "20240001": "Waiting for faculty", "20240061": "Not prepared", "20240063": "Not prepared", "20240066": "Not prepared", "20240068": "Agreed", "20240070": "Not prepared", "20240011": "Not prepared" },
  rateQueue: [
    { id: "20240061", submitted: "Jan 5", self: 4.35, sent: false },
    { id: "20240063", submitted: "Jan 5", self: 4.52, sent: false },
    { id: "20240066", submitted: "Jan 6", self: 4.1, sent: false },
    { id: "20240068", submitted: "Jan 6", self: 4.41, sent: false },
    { id: "20240070", submitted: "Jan 7", self: 4.2, sent: false },
  ],
  otherRatings: {},
  opcrs: [
    { office: "Office A", code: "MSUN-OFA-OPCR-01-2026-REV00", stage: "Approved", rows: structuredClone(D.officeAOpcr), lastSaved: "Jun 22", budget: 315000, editedRows: 0 },
    { office: "Office B", code: "MSUN-OFB-OPCR-01-2026-REV00", stage: "PMT review", rows: structuredClone(D.officeAOpcr).slice(0, 7), lastSaved: "Jun 26", budget: 280000, editedRows: 0 },
    { office: "Office C", code: "MSUN-OFC-OPCR-01-2026-REV00", stage: "OME check", rows: structuredClone(D.officeAOpcr).map((r, i) => (i === 1 || i === 4 ? { ...r, edited: true, target: (r.target ?? 0) + 2 } : r)), lastSaved: "Jun 25", budget: 260000, editedRows: 2 },
    { office: "Office D", code: "MSUN-OFD-OPCR-01-2026-REV00", stage: "Not started", rows: [], lastSaved: "—", budget: 240000, editedRows: 0 },
    { office: "Office E", code: "MSUN-OFE-OPCR-01-2026-REV00", stage: "Chancellor approval", rows: structuredClone(D.officeAOpcr).slice(0, 6), lastSaved: "Jun 20", budget: 210000, editedRows: 0 },
  ],
  deadlines: { opcrLock: null, ipcrSemester: "First semester", ipcrDate: null, ipcrPosted: false },
  templates: { opcr: "template-OPCR-Format.xlsx", ipcr: null, released: false },
  reminded: [],
  flagged: Object.fromEntries(D.flaggedItems.map((f) => [f.id, "To review" as const])),
  appeals: structuredClone(D.appeals),
  officeRatings: structuredClone(D.officeRatings),
  assessments: [
    { office: "Office A", status: "To assess", rows: 8, inOn: "Jan 15", rating: null },
    { office: "Office C", status: "To assess", rows: 9, inOn: "Jan 20", rating: null },
    { office: "Office B", status: "Final", rows: 7, inOn: "Jan 14", rating: 4.4 },
    { office: "Office D", status: "Not in yet", rows: 0, inOn: "—", rating: null },
  ],
  pmtValidated: [],
  topSentToChancellor: false,
  topApproved: false,
  notices: structuredClone(D.notices),
});

const KEY = "myperf_demo_v1";

function load(): AppState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as AppState;
  } catch { /* use fresh sample data */ }
  return seed();
}

interface StoreValue { state: AppState; update: (fn: (draft: AppState) => void) => void; reset: () => void }

const StoreContext = createContext<StoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const update = (fn: (draft: AppState) => void) =>
    setState((prev) => { const draft = structuredClone(prev); fn(draft); return draft; });

  return <StoreContext.Provider value={{ state, update, reset: () => setState(seed()) }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider");
  return ctx;
}

/** Add a notice to a role's notification list. */
export function pushNotice(s: AppState, role: Role, title: string, detail: string, icon = "bell") {
  s.notices[role].unshift({ id: `${role}-${Date.now()}-${Math.random()}`, title, detail, date: "Today", icon, read: false });
}
