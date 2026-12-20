import { Fragment, useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useStore } from "../../store/Store";
import { ipcrFormOf, ipcrTasksOf, nameOf, opcrTasksOf, peopleOf, progressOf, userById } from "../../store/selectors";
import { IpcrViewModal } from "../../components/IpcrViewModal";
import { fmtDateTime } from "../../lib/format";
import { Chips, PageHeader, Pill, Progress, SearchBox, Select, TableWrap, td, th, Cols, Field } from "../../components/ui";
import { officeRows, opcrPill } from "./common";

export default function Submissions() {
  const { state } = useStore();
  const rows = officeRows(state);
  const [kind, setKind] = useState<"all" | "opcr" | "ipcr">("all");
  const [office, setOffice] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string[]>([]);
  const [viewPerson, setViewPerson] = useState<string | null>(null);
  const flip = (c: string) => setOpen((o) => (o.includes(c) ? o.filter((x) => x !== c) : [...o, c]));

  const waiting = useMemo(() => {
    const list: { office: string; who: string; form: "OPCR" | "IPCR"; evidence: string; at?: string; to: string }[] = [];
    state.opcrForms.filter((f) => f.status === "submitted").forEach((f) => {
      const t = opcrTasksOf(state, f.office);
      const o = state.offices.find((x) => x.code === f.office);
      list.push({ office: f.office, who: "—", form: "OPCR", evidence: `${t.filter((x) => x.evidence.length).length} of ${t.length} tasks`, at: f.submittedAt, to: "OVCAA" });
    });
    state.ipcrForms.filter((f) => f.status === "submitted").forEach((f) => {
      const u = userById(state, f.ownerId);
      const t = ipcrTasksOf(state, f.ownerId);
      const head = state.offices.find((o) => o.code === u?.office);
      list.push({ office: u?.office ?? "", who: nameOf(state, f.ownerId), form: "IPCR", evidence: `${t.filter((x) => x.evidence.length).length} of ${t.length} tasks`, at: f.submittedAt, to: head?.kind === "college" ? "Dean" : "Head" });
    });
    return list.sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
  }, [state]);

  const shown = waiting.filter((w) => (kind === "all" || w.form.toLowerCase() === kind) && (office === "all" || w.office === office)
    && (w.who + " " + w.office).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Submissions" sub="Final OPCRs and IPCRs with evidence · 1st Half 2027 (January to June)" />
      <h2 className="mb-2 text-[15px] font-bold">Monitoring summary</h2>
      <TableWrap className="mb-7">
        <table className="w-full min-w-[640px] table-fixed">
          <Cols w={[6, 14, 18, 18, 44]} />
          <thead><tr><th className={th}><span className="sr-only">Show list</span></th><th className={th}>Office</th><th className={th}>Office OPCR</th><th className={th}>IPCRs submitted</th><th className={th}>IPCR progress</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const p = opcrPill(r.opcr.status);
              const isOpen = open.includes(r.office.code);
              const people = peopleOf(state, r.office.code);
              const groups = r.office.kind === "college"
                ? [...state.depts.filter((d) => d.office === r.office.code).map((d) => ({ name: `${d.code} · ${d.name}`, list: people.filter((x) => x.dept === d.code) })),
                   { name: "Other faculty", list: people.filter((x) => !x.dept || !state.depts.some((d) => d.code === x.dept)) }]
                : [{ name: "Staff", list: people }];
              return (
                <Fragment key={r.office.code}>
                  <tr onClick={() => flip(r.office.code)} className="cursor-pointer hover:bg-slate-50">
                    <td className={td}>
                      <button type="button" aria-expanded={isOpen} aria-label={`${isOpen ? "Hide" : "Show"} ${r.office.code} list`} onClick={(e) => { e.stopPropagation(); flip(r.office.code); }}
                        className="rounded-md border border-slate-300 p-1 hover:bg-white">{isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</button>
                    </td>
                    <td className={`${td} font-bold`}>{r.office.code}</td>
                    <td className={td}><Pill tone={p.tone}>{p.label}</Pill></td>
                    <td className={td}>{r.sent} of {r.total}</td>
                    <td className={td}><Progress pct={r.pct} tone={r.pct === 100 ? "green" : "blue"} /></td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={5} className="border-b border-slate-200 bg-slate-50 px-5 py-3">
                        <div className="text-xs font-semibold text-slate-500">{r.office.name}</div>
                        {groups.filter((g) => g.list.length).map((g) => (
                          <div key={g.name} className="mt-2">
                            <div className="mb-1 text-[13px] font-bold">{g.name}</div>
                            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                              {g.list.map((u) => {
                                const f = ipcrFormOf(state, u.id);
                                const pr = progressOf(ipcrTasksOf(state, u.id));
                                const pp = opcrPill(f.status);
                                return (
                                  <div key={u.id} className="grid grid-cols-[1fr_110px_160px] items-center gap-3 border-b border-slate-100 px-3 py-2 text-[13px] last:border-0">
                                    <button type="button" onClick={() => setViewPerson(u.id)} className="truncate text-left font-semibold text-brand-700 hover:underline">{u.name}<span className="font-normal text-slate-500"> · {u.position}</span></button>
                                    <span><Pill tone={pp.tone}>{pp.label}</Pill></span>
                                    <Progress pct={pr.pct} tone={pr.pct === 100 ? "green" : "blue"} />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                        {people.length === 0 && <div className="mt-2 text-[13px] text-slate-500">No employees yet.</div>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </TableWrap>
      <h2 className="mb-3 text-[15px] font-bold">Final, with evidence, not graded yet</h2>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <Field label="Form"><Chips value={kind} onChange={setKind} items={[
          { key: "all", label: `All (${waiting.length})` },
          { key: "opcr", label: `OPCR (${waiting.filter((w) => w.form === "OPCR").length})` },
          { key: "ipcr", label: `IPCR (${waiting.filter((w) => w.form === "IPCR").length})` },
        ]} /></Field>
        <Select label="Office" value={office} onChange={setOffice} className="w-44" options={[{ value: "all", label: "All offices" }, ...state.offices.map((o) => ({ value: o.code, label: o.code }))]} />
        <SearchBox label="Search" value={q} onChange={setQ} placeholder="Name or office" className="w-64" />
      </div>
      <TableWrap>
        <table className="w-full min-w-[760px] table-fixed">
          <Cols w={[10, 18, 9, 14, 22, 27]} />
          <thead><tr><th className={th}>Office</th><th className={th}>Employee</th><th className={th}>Form</th><th className={th}>Evidence</th><th className={th}>Submitted on</th><th className={th}>Status</th></tr></thead>
          <tbody>
            {shown.map((w, i) => (
              <tr key={i}>
                <td className={`${td} font-bold`}>{w.office}</td><td className={td}>{w.who}</td><td className={td}>{w.form}</td>
                <td className={td}>{w.evidence}</td><td className={td}>{fmtDateTime(w.at)}</td>
                <td className={td}><Pill tone="blue">Waiting for grade · {w.to}</Pill></td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td className={`${td} text-center text-slate-500`} colSpan={6}>Nothing is waiting for a grade.</td></tr>}
          </tbody>
        </table>
      </TableWrap>
      <IpcrViewModal ownerId={viewPerson} onClose={() => setViewPerson(null)} />
    </>
  );
}
