// Submissions: on-time, late and missing IPCRs. The OHRM can send reminders.
import { useState } from "react";
import { useStore, pushNotice } from "../../store/AppStore";
import { submissions } from "../../data";
import { Avatar, Badge, Button, Card, EmptyState, Field, LoadingState, Modal, PageHeader, Pager, SearchBox, Select, TableCard, Tabs, Toast, Toolbar, inputCls, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

type Tab = "All" | "On time" | "Late" | "Not submitted";

export default function Submissions() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("All");
  const [office, setOffice] = useState("All offices");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [remind, setRemind] = useState<string[] | null>(null);
  const [msg, setMsg] = useState("Please submit your IPCR in MyPerf on or before the posted deadline.");
  const [view, setView] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const juanSubmitted = ["Submitted", "Sent to the OHRM", "Validated", "Released"].includes(state.ipcrStatus);
  const all = submissions.map((s) => (s.id === "20240001" && !juanSubmitted ? { ...s, submitted: null, status: "Not submitted" as const } : s));
  const list = all.filter((s) => (tab === "All" || s.status === tab) && (office === "All offices" || s.office === office) && `${s.name} ${s.id}`.toLowerCase().includes(q.toLowerCase()));
  const counts = { All: 160, "On time": 100, Late: 6, "Not submitted": 54 };
  const viewed = all.find((s) => s.id === view);

  return (
    <>
      <PageHeader title="Submissions" subtitle={`First semester IPCRs · Deadline to HRMO: ${state.deadlines.ipcrDate ?? "January 10, 2027"}`}
        actions={picked.length > 0 && <Button onClick={() => setRemind(picked)}>Send reminder ({picked.length})</Button>} />
      <Toolbar left={<Tabs value={tab} onChange={(t) => { setTab(t); setPicked([]); }} tabs={(["All", "On time", "Late", "Not submitted"] as Tab[]).map((t) => ({ key: t, label: t, count: counts[t] }))} />}
        right={<><Select label="Office" value={office} onChange={setOffice} options={["All offices", "Office A", "Office B", "Office C", "Office D"]} /><SearchBox value={q} onChange={setQ} /></>} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={counts[tab]} />}>
          <thead className="border-b border-slate-200"><tr>
            <th className={th}><input type="checkbox" aria-label="Select all not submitted on this page" className="h-4 w-4" checked={list.filter((s) => s.status === "Not submitted").length > 0 && list.filter((s) => s.status === "Not submitted").every((s) => picked.includes(s.id))} onChange={(e) => setPicked(e.target.checked ? list.filter((s) => s.status === "Not submitted").map((s) => s.id) : [])} /></th>
            <th className={th}>Employee</th><th className={th}>Office</th><th className={th}>Submitted on</th><th className={th}>Status</th><th className={`${th} text-right`}>Action</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={6}><EmptyState title="No employees found" message="Try another tab, office or search." /></td></tr>
            : list.map((s) => (
              <tr key={s.id}>
                <td className={td}><input type="checkbox" aria-label={`Select ${s.name}`} className="h-4 w-4" disabled={s.status !== "Not submitted"} checked={picked.includes(s.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, s.id] : picked.filter((x) => x !== s.id))} /></td>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={s.initials} /><span><span className="block font-semibold text-slate-900">{s.name}</span><span className="text-xs text-slate-500">{s.id}</span></span></span></td>
                <td className={td}>{s.office}</td>
                <td className={td}>{s.submitted ?? "Not yet"}</td>
                <td className={td}><Badge tone={s.status === "On time" ? "green" : s.status === "Late" ? "yellow" : "red"}>{s.status}</Badge>{s.status === "Late" && <span className="mt-1 block text-[11px] text-amber-700">Not eligible for awards</span>}</td>
                <td className={`${td} text-right`}>{s.status === "Not submitted"
                  ? <Button size="sm" variant="secondary" disabled={state.reminded.includes(s.id)} onClick={() => setRemind([s.id])}>{state.reminded.includes(s.id) ? "Reminded" : "Remind"}</Button>
                  : <Button size="sm" variant="secondary" onClick={() => setView(s.id)}>View</Button>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Modal open={!!remind} title="Send reminder" subtitle={`${remind?.length ?? 0} employee(s) will get this message in MyPerf.`} onClose={() => setRemind(null)}
        footer={<><Button variant="secondary" onClick={() => setRemind(null)}>Cancel</Button><Button disabled={!msg.trim()} onClick={() => {
          update((d) => { d.reminded.push(...(remind ?? [])); if (remind?.includes("20240001")) pushNotice(d, "Faculty", "Reminder from the OHRM", msg, "clock"); });
          setToast(`Reminder sent to ${remind?.length} employee(s)`); setRemind(null); setPicked([]);
        }}>Send reminder</Button></>}>
        <Field label="Message" required><textarea rows={3} className={`${inputCls} py-2`} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
      </Modal>
      <Modal open={!!viewed} title={viewed ? `${viewed.name}'s IPCR` : ""} subtitle={viewed ? `${viewed.office} · submitted ${viewed.submitted}` : ""} onClose={() => setView(null)} footer={<Button onClick={() => setView(null)}>Close</Button>}>
        <p className="text-sm text-slate-600">The IPCR is complete and received by the OHRM for recordkeeping and monitoring. Status: <b>{viewed?.status}</b>.</p>
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
