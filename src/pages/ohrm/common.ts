// Numbers shared by the OHRM pages.
import type { State } from "../../data/types";
import { ipcrFormOf, opcrFormOf, peopleOf } from "../../store/selectors";

export function officeRows(s: State) {
  return s.offices.map((o) => {
    const people = peopleOf(s, o.code);
    const sent = people.filter((p) => ipcrFormOf(s, p.id).status !== "open").length;
    const f = opcrFormOf(s, o.code);
    return { office: o, opcr: f, sent, total: people.length, pct: people.length ? Math.round((sent * 100) / people.length) : 0 };
  });
}

export const opcrPill = (status: string) =>
  status === "graded" ? { tone: "green" as const, label: "Graded" } : status === "submitted" ? { tone: "blue" as const, label: "Submitted" } : { tone: "amber" as const, label: "Not yet" };
