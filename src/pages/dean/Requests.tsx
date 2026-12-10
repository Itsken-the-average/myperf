// Requests: faculty task picks and target changes. The Dean accepts or declines.
import { useState } from "react";
import { useStore, pushNotice, type ChangeRequest } from "../../store/AppStore";
import { Alert, Avatar, Badge, Button, Card, EmptyState, LoadingState, Modal, Note, PageHeader, Pager, SearchBox, Select, TableCard, Tabs, Toast, Toolbar, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function Requests() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const [type, setType] = useState("All requests");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<ChangeRequest | null>(null);
  const [toast, setToast] = useState("");
  const pending = state.requests.filter((r) => r.status === "pending");
  const done = state.requests.filter((r) => r.status !== "pending");
  const list = (tab === "pending" ? pending : done).filter((r) => (type === "All requests" || r.type === type) && `${r.name} ${r.empId}`.toLowerCase().includes(q.toLowerCase()));

  function decide(r: ChangeRequest, accept: boolean) {
    update((d) => {
      const x = d.requests.find((y) => y.id === r.id)!;
      x.status = accept ? "accepted" : "declined";
      if (r.empId === "20240001") {
        if (accept && r.rowId && r.newTarget) {
          const row = d.ipcrRows.find((y) => y.id === r.rowId);
          if (row) row.target = r.newTarget;
        }
        if (d.ipcrStatus === "Change requested") d.ipcrStatus = "For your review";
        pushNotice(d, "Faculty", accept ? "Your Dean accepted your change" : "Your Dean kept the target", `${r.title}${accept && r.newTarget ? `: your target is now ${r.newTarget}` : ""}`, accept ? "check" : "undo");
      }
    });
    setOpen(null); setToast(accept ? "Request accepted. The IPCR is updated." : "Request declined.");
  }

  return (
    <>
      <PageHeader title="Requests" subtitle="Faculty task picks and target changes. Answer them so faculty can agree to their IPCR by July 31." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={[{ key: "pending", label: "To review", count: pending.length }, { key: "done", label: "Done", count: done.length + 5 }]} />}
        right={<><Select label="Type" value={type} onChange={setType} options={["All requests", "Target change", "Task pick"]} /><SearchBox value={q} onChange={setQ} /></>} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Employee</th><th className={th}>Request</th><th className={th}>Details</th><th className={th}>Sent</th><th className={`${th} text-right`}>{tab === "pending" ? "Action" : "Decision"}</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title={tab === "pending" ? "No requests to review" : "No answered requests yet"} message="Task picks and target changes from faculty show here." /></td></tr>
            : list.map((r) => (
              <tr key={r.id}>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={r.initials} /><span><span className="block font-semibold text-slate-900">{r.name}</span><span className="text-xs text-slate-500">{r.empId}</span></span></span></td>
                <td className={td}><Badge tone={r.type === "Task pick" ? "gray" : "blue"}>{r.type}</Badge></td>
                <td className={td}><span className="block font-semibold text-slate-900">{r.title}</span><span className="text-xs text-slate-500">{r.detail}</span></td>
                <td className={td}>{r.sent}</td>
                <td className={`${td} text-right`}>{r.status === "pending" ? <Button size="sm" variant="secondary" onClick={() => setOpen(r)}>Review</Button> : <Badge tone={r.status === "accepted" ? "green" : "red"}>{r.status === "accepted" ? "Accepted" : "Declined"}</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Accepted changes update the IPCR right away. The faculty member is asked to agree again.</Note>

      <Modal open={!!open} title={open?.type === "Task pick" ? "Review task pick" : "Review target change"} subtitle={open ? `${open.name} · ${open.empId}` : ""} onClose={() => setOpen(null)}
        footer={open && <><Button variant="secondary" onClick={() => decide(open, false)}>{open.type === "Task pick" ? "Decline" : "Keep the target"}</Button><Button onClick={() => decide(open, true)}>Accept</Button></>}>
        {open && (
          <div className="space-y-3 text-sm">
            <div className="rounded-lg bg-slate-50 p-3"><p className="font-semibold text-slate-900">{open.title}</p><p className="text-slate-600">{open.detail}</p></div>
            {open.reason ? <div><p className="text-xs font-semibold text-slate-500">Reason</p><p className="text-slate-700">{open.reason}</p></div> : <Alert kind="info">No reason was given.</Alert>}
          </div>
        )}
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
