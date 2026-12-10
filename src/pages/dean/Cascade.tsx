// Cascade IPCRs: the Dean prepares each IPCR from the approved OPCR.
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useStore } from "../../store/AppStore";
import { officeAStaff } from "../../data";
import { Alert, Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, LoadingState, Note, PageHeader, Pager, SearchBox, Select, TableCard, Tabs, Toast, Toolbar, td, th } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { useLoading } from "../../lib/useLoading";

type Tab = "Not prepared" | "Waiting for faculty" | "Agreed";
const rankOf = (p: string) => (p.includes("Professor") ? (p.includes("Associate") ? "Associate Professor" : "Assistant Professor") : p.includes("Instructor") ? "Instructor" : "Staff");

export default function Cascade() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("Not prepared");
  const [rank, setRank] = useState("All ranks");
  const [q, setQ] = useState("");
  const list = officeAStaff.filter((p) => state.cascade[p.id] === tab && (rank === "All ranks" || rankOf(p.position) === rank) && `${p.name} ${p.id}`.toLowerCase().includes(q.toLowerCase()));
  const count = (t: Tab) => officeAStaff.filter((p) => state.cascade[p.id] === t).length;
  const picks: Record<string, string> = { "20240001": "R.2 · approved" };
  state.requests.filter((r) => r.type === "Task pick" && r.status === "pending").forEach((r) => (picks[r.empId] = "R.2 · waiting for you"));

  return (
    <>
      <PageHeader title="Cascade IPCRs" subtitle="Prepare each IPCR from the approved OPCR, then send it to the faculty member or staff." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={(["Not prepared", "Waiting for faculty", "Agreed"] as Tab[]).map((t) => ({ key: t, label: t, count: count(t) }))} />}
        right={<><Select label="Rank" value={rank} onChange={setRank} options={["All ranks", "Instructor", "Assistant Professor", "Associate Professor", "Staff"]} /><SearchBox value={q} onChange={setQ} /></>} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Employee</th><th className={th}>Position</th><th className={th}>Pre-filled rows</th><th className={th}>Task picks</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title="No one here" message={q || rank !== "All ranks" ? "No employee matches your search or filter." : `No IPCRs are "${tab}" right now.`} /></td></tr>
            : list.map((p) => (
              <tr key={p.id}>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={p.initials} /><span><span className="block font-semibold text-slate-900">{p.name}</span><span className="text-xs text-slate-500">{p.id}</span></span></span></td>
                <td className={td}>{p.position}</td>
                <td className={td}>{p.position.includes("Administrative") ? "2" : "5"} from the OPCR</td>
                <td className={td}>{picks[p.id] ? <Badge tone={picks[p.id].includes("waiting") ? "yellow" : "green"}>{picks[p.id]}</Badge> : "—"}</td>
                <td className={`${td} text-right`}><Button size="sm" variant="secondary" onClick={() => navigate(`/cascade/${p.id}`)}>{tab === "Not prepared" ? "Prepare" : "View"}</Button></td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>MyPerf pre-fills each IPCR with the OPCR rows marked All faculty or All personnel, plus approved task picks.</Note>
    </>
  );
}

/** Prepare one IPCR: pick OPCR rows and set each row's individual target and weight. */
export function PrepareIpcr() {
  const { id } = useParams();
  const { state, update } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const person = officeAStaff.find((p) => p.id === id);
  const opcr = state.opcrs.find((o) => o.office === "Office A")!;
  const status = person ? state.cascade[person.id] : undefined;
  const readOnly = status !== "Not prepared";
  const initial = useMemo(() => Object.fromEntries(opcr.rows.map((r) => [r.id, {
    on: r.accountable === "All faculty" || r.accountable === "All personnel",
    target: r.target ? String(Math.max(1, Math.round(r.target / 20))) : "1",
    weight: String(r.weight),
  }])), [opcr.rows]);
  const [rows, setRows] = useState(initial);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  if (loading) return <LoadingState />;
  if (!person) return <Card><ErrorState title="Employee not found" message="This employee is not in Office A." action={<Button onClick={() => navigate("/cascade")}>Back to Cascade IPCRs</Button>} /></Card>;

  const picked = opcr.rows.filter((r) => rows[r.id].on);
  const total = picked.reduce((a, r) => a + (Number(rows[r.id].weight) || 0), 0);

  function trySend() {
    if (picked.length === 0) return setError("Pick at least one row from the OPCR.");
    if (picked.some((r) => !(Number(rows[r.id].target) > 0))) return setError("Every picked row needs a target greater than 0.");
    if (total !== 100) return setError(`The weights add up to ${total}%. They must add up to 100%.`);
    setError(""); setConfirm(true);
  }

  return (
    <>
      <PageHeader back={{ to: "/cascade", label: "Cascade IPCRs" }} title={readOnly ? "IPCR" : "Prepare IPCR"} subtitle={`${person.name} · ${person.position} · Office A`}
        actions={!readOnly && <Button onClick={trySend}>Send to faculty</Button>} />
      {readOnly && <div className="mb-4"><Alert kind="info">This IPCR was already sent. Status: {status}.</Alert></div>}
      {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}
      <FormTableShell head={<>
        <th className="px-4 py-3 text-xs font-semibold text-slate-500">Include</th>
        <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
        <th className="px-4 py-3 text-xs font-semibold text-slate-500">Accountable (OPCR)</th>
        <th className="px-4 py-3 text-xs font-semibold text-slate-500">Individual target</th>
        <th className="px-4 py-3 text-xs font-semibold text-slate-500">Weight %</th>
      </>} foot={<tr><td colSpan={4} className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Total weight</td><td className={`px-4 py-3 font-bold ${total === 100 ? "text-emerald-700" : "text-red-600"}`}>{total}%</td></tr>}>
        {toLines(opcr.rows).map((l, i) =>
          l.kind === "band" ? <BandRow key={i} label={l.label} weight={l.weight} cols={5} weightCol={4} />
          : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={5} />
          : (
            <tr key={l.row.id} className={rows[l.row.id].on ? "" : "opacity-60"}>
              <td className="px-4 py-2.5"><input type="checkbox" aria-label={`Include ${l.row.code}`} className="h-5 w-5" disabled={readOnly} checked={rows[l.row.id].on} onChange={(e) => setRows({ ...rows, [l.row.id]: { ...rows[l.row.id], on: e.target.checked } })} /></td>
              <MfoCell code={l.row.code} mfo={l.row.mfo} sub={l.row.measure} />
              <td className="px-4 py-2.5 text-slate-600">{l.row.accountable}</td>
              <td className="px-4 py-2.5"><input aria-label="Target" inputMode="numeric" disabled={readOnly || !rows[l.row.id].on} className="min-h-10 w-24 rounded-lg border border-slate-200 px-2" value={rows[l.row.id].target} onChange={(e) => setRows({ ...rows, [l.row.id]: { ...rows[l.row.id], target: e.target.value } })} /></td>
              <td className="px-4 py-2.5"><input aria-label="Weight" inputMode="numeric" disabled={readOnly || !rows[l.row.id].on} className="min-h-10 w-20 rounded-lg border border-slate-200 px-2" value={rows[l.row.id].weight} onChange={(e) => setRows({ ...rows, [l.row.id]: { ...rows[l.row.id], weight: e.target.value } })} /></td>
            </tr>
          ))}
      </FormTableShell>
      <Note>Section totals follow the MSUN forms: Strategic 40%, Core 40%, Support 20%. All rows together must be 100%.</Note>
      <ConfirmDialog open={confirm} title="Send this IPCR?" confirmLabel="Yes, send" cancelLabel="Not yet"
        message={`${person.name} will be asked to review the targets and agree by July 31, 2026.`}
        onCancel={() => setConfirm(false)}
        onConfirm={() => { update((d) => { d.cascade[person.id] = "Waiting for faculty"; }); setConfirm(false); setToast(`IPCR sent to ${person.name}`); setTimeout(() => navigate("/cascade"), 900); }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
