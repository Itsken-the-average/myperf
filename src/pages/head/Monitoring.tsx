// Monitoring for the Dean, Head and Chairperson: who has done how much.
import { useMemo, useState } from "react";
import { useMe, useStore } from "../../store/Store";
import { ipcrFormOf, ipcrTasksOf, lastUpload, peopleOf, progressOf } from "../../store/selectors";
import { fmtDateTime } from "../../lib/format";
import { Button, PageHeader, Pill, Progress, SearchBox, Select, TableWrap, td, th } from "../../components/ui";
import { IpcrViewModal } from "../../components/IpcrViewModal";

const BANDS = [
  { value: "all", label: "All" },
  { value: "25", label: "25%" },
  { value: "50", label: "50%" },
  { value: "75", label: "75%" },
  { value: "100", label: "100%" },
];

export default function Monitoring() {
  const me = useMe();
  const { state } = useStore();
  const isChair = me.role === "chair";
  const college = state.offices.find((o) => o.code === me.office)?.kind === "college";
  const depts = state.depts.filter((d) => d.office === me.office);
  const [dept, setDept] = useState(isChair ? me.dept! : "all");
  const [q, setQ] = useState("");
  const [band, setBand] = useState("all");
  const [view, setView] = useState<string | null>(null);

  const people = useMemo(() => {
    let list = peopleOf(state, me.office!).filter((p) => p.id !== me.id);
    if (isChair) list = list.filter((p) => p.dept === me.dept && p.role === "employee");
    else if (dept !== "all") list = list.filter((p) => p.dept === dept);
    return list.map((p) => {
      const t = ipcrTasksOf(state, p.id);
      return { p, prog: progressOf(t), last: lastUpload(t), form: ipcrFormOf(state, p.id) };
    });
  }, [state, me, dept, isChair]);

  const inBand = (pct: number) => band === "all" ? true : band === "100" ? pct === 100 : band === "75" ? pct >= 75 && pct < 100 : band === "50" ? pct >= 50 && pct < 75 : pct < 50;
  const shown = people.filter((r) => inBand(r.prog.pct) && r.p.name.toLowerCase().includes(q.toLowerCase()));
  const count = (b: string) => people.filter((r) => (b === "all" ? true : b === "100" ? r.prog.pct === 100 : b === "75" ? r.prog.pct >= 75 && r.prog.pct < 100 : b === "50" ? r.prog.pct >= 50 && r.prog.pct < 75 : r.prog.pct < 50)).length;
  const statusPill = (s: string) => s === "graded" ? <Pill tone="green">Graded</Pill> : s === "submitted" ? <Pill tone="blue">Submitted</Pill> : <Pill>In progress</Pill>;

  return (
    <>
      <PageHeader title="Monitoring" />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        {college && !isChair && <Select label="Department" value={dept} onChange={setDept} className="w-60"
          options={[{ value: "all", label: "All departments" }, ...depts.map((d) => ({ value: d.code, label: `${d.code} · Chair: ${state.users.find((u) => u.id === d.chairId)?.last}` }))]} />}
        <SearchBox value={q} onChange={setQ} placeholder={isChair ? "Search faculty" : college ? "Search employee" : "Search staff"} className="w-64" />
        <Select label="Progress" value={band} onChange={setBand} className="w-40" options={BANDS.map((b) => ({ value: b.value, label: `${b.label} (${count(b.value)})` }))} />
      </div>
      <TableWrap>
        <table className="w-full min-w-[760px]">
          <thead><tr><th className={th}>Employee</th><th className={th}>Tasks done</th><th className={`${th} w-[30%]`}>Progress (evidence or done)</th><th className={th}>Last upload</th><th className={th}>IPCR</th><th className={th} /></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.p.id}>
                <td className={td}><div className="font-semibold">{r.p.name}</div><div className="text-xs text-slate-500">{r.p.position} · {r.p.dept ?? r.p.office}</div></td>
                <td className={td}>{r.prog.done} of {r.prog.total}</td>
                <td className={td}><Progress pct={r.prog.pct} tone={r.prog.pct === 100 ? "green" : "blue"} /></td>
                <td className={`${td} whitespace-nowrap`}>{fmtDateTime(r.last)}</td>
                <td className={td}>{statusPill(r.form.status)}</td>
                <td className={td}><Button size="sm" onClick={() => setView(r.p.id)}>View IPCR</Button></td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-slate-500`}>No one matches.</td></tr>}
          </tbody>
        </table>
      </TableWrap>
      <IpcrViewModal ownerId={view} onClose={() => setView(null)} />
    </>
  );
}
