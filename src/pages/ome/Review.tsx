// OME reviews and approves every OPCR and IPCR (acting for the Chancellor) before Jan 5.
import { useState } from "react";
import { useStore } from "../../store/Store";
import { approveIpcr, approveOpcr } from "../../store/actions";
import { ipcrFormOf, opcrFormOf, opcrTasksOf, peopleOf, userById } from "../../store/selectors";
import { fmtDate } from "../../lib/format";
import { Button, Modal, PageHeader, Pill, SearchBox, Tabs, TableWrap, td, th } from "../../components/ui";
import { OpcrViewModal } from "../../components/OpcrViewModal";
import { IpcrViewModal } from "../../components/IpcrViewModal";

export default function Review() {
  const { state, update, toast } = useStore();
  const [tab, setTab] = useState<"opcr" | "ipcr">("opcr");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [viewOffice, setViewOffice] = useState<string | null>(null);
  const [viewPerson, setViewPerson] = useState<string | null>(null);

  const opcrRows = state.offices.map((o) => ({ key: o.code, office: o, form: opcrFormOf(state, o.code), tasks: opcrTasksOf(state, o.code).length }))
    .filter((r) => (r.office.code + " " + userById(state, r.office.headId)?.last).toLowerCase().includes(q.toLowerCase()));
  const people = state.offices.flatMap((o) => peopleOf(state, o.code));
  const ipcrRows = people.map((p) => ({ key: p.id, p, form: ipcrFormOf(state, p.id), tasks: state.ipcrTasks.filter((t) => t.ownerId === p.id).length }))
    .filter((r) => (r.p.name + " " + r.p.office).toLowerCase().includes(q.toLowerCase()));
  const rows = tab === "opcr" ? opcrRows : ipcrRows;
  // The OME can only review after the assignments are confirmed (final).
  const ready = (key: string) => {
    if (tab === "opcr") return !!state.locks[`opcr|${key}`];
    const p = userById(state, key);
    const o = state.offices.find((x) => x.code === p?.office);
    return o?.kind === "college" && p?.dept ? !!state.locks[`chair|${p.dept}`] : !!state.locks[`opcr|${p?.office}`];
  };
  const canPick = rows.filter((r) => !r.form.approvedByOme && r.tasks > 0 && ready(r.key)).map((r) => r.key);
  const allOn = canPick.length > 0 && canPick.every((k) => picked.includes(k));

  const approve = () => {
    update((d) => picked.forEach((k) => (tab === "opcr" ? approveOpcr(d, k) : approveIpcr(d, k))));
    toast(`${picked.length} ${tab.toUpperCase()}${picked.length > 1 ? "s" : ""} approved.`);
    setPicked([]);
  };
  const cb = (on: boolean, disabled: boolean, onClick: () => void, label: string) => (
    <input type="checkbox" checked={on} disabled={disabled} onChange={onClick} aria-label={label} className="h-4 w-4 accent-brand-600" />
  );

  return (
    <>
      <PageHeader title="Review OPCR / IPCR" sub="Acting for the Chancellor after the meeting · approve every form before Jan 5, 2027" right={<Pill tone="dark">Due Jan 5, 2027</Pill>} />
      <Tabs value={tab} onChange={(v) => { setTab(v); setPicked([]); }} items={[{ key: "opcr", label: `OPCR (${opcrRows.length})` }, { key: "ipcr", label: `IPCR (${people.length})` }]} />
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">{cb(allOn, canPick.length === 0, () => setPicked(allOn ? [] : canPick), "Select all")} Select all</label>
        <Button variant="primary" size="sm" disabled={picked.length === 0} onClick={approve}>Approve selected ({picked.length})</Button>
        <span className="flex-1" />
        <SearchBox value={q} onChange={setQ} placeholder={tab === "opcr" ? "Search office or head" : "Search name or office"} className="w-64" />
      </div>
      <TableWrap>
        <table className="w-full min-w-[720px]">
          <thead><tr><th className={`${th} w-10`} /><th className={th}>{tab === "opcr" ? "Office" : "Employee"}</th><th className={th}>{tab === "opcr" ? "Head" : "Office"}</th><th className={th}>Tasks</th>{!allOn && <th className={th}>Status</th>}<th className={th}>Actions</th></tr></thead>
          <tbody>
            {rows.map((r: any) => {
              const approved = !!r.form.approvedByOme;
              const empty = r.tasks === 0;
              return (
                <tr key={r.key}>
                  <td className={td}>{cb(picked.includes(r.key), approved || empty || !ready(r.key), () => setPicked((p) => (p.includes(r.key) ? p.filter((x) => x !== r.key) : [...p, r.key])), `Select ${r.key}`)}</td>
                  <td className={`${td} font-bold`}>{tab === "opcr" ? r.office.code : r.p.name}</td>
                  <td className={td}>{tab === "opcr" ? userById(state, r.office.headId)?.last : `${r.p.office}${r.p.dept ? ` · ${r.p.dept}` : ""}`}</td>
                  <td className={td}>{r.tasks || "—"}</td>
                  {/* Status is hidden while "Select all" is on: the ticked boxes already show what will be approved. */}
                  {!allOn && <td className={td}>{approved ? <Pill tone="green">Approved · {fmtDate(r.form.approvedByOme)}</Pill> : empty ? <Pill>No tasks yet</Pill> : !ready(r.key) ? <Pill tone="amber">Waiting</Pill> : <Pill tone="red">Not approved</Pill>}</td>}
                  <td className={td}><Button size="sm" disabled={empty} onClick={() => (tab === "opcr" ? setViewOffice(r.key) : setViewPerson(r.key))}>View</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableWrap>
      <OpcrViewModal office={viewOffice} onClose={() => setViewOffice(null)}
        footer={viewOffice && !opcrFormOf(state, viewOffice).approvedByOme && !!state.locks[`opcr|${viewOffice}`] && <Button variant="primary" onClick={() => { update((d) => approveOpcr(d, viewOffice)); toast(`${viewOffice} OPCR approved.`); setViewOffice(null); }}>Approve</Button>} />
      <IpcrViewModal ownerId={viewPerson} onClose={() => setViewPerson(null)} />
    </>
  );
}
