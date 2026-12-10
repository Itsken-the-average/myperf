// Flagged Items: IPCRs MyPerf marked as incomplete. Send back or file each one.
import { useState } from "react";
import { useStore } from "../../store/AppStore";
import { flaggedItems, type Flagged } from "../../data";
import { Alert, Avatar, Badge, Button, Card, EmptyState, Field, LoadingState, Modal, Note, PageHeader, Pager, SearchBox, Select, TableCard, Tabs, Toast, Toolbar, inputCls, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

type Tab = "To review" | "Sent back" | "Completed";

export default function FlaggedItems() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("To review");
  const [issue, setIssue] = useState("All issues");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Flagged | null>(null);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const count = (t: Tab) => flaggedItems.filter((f) => state.flagged[f.id] === t).length;
  const list = flaggedItems.filter((f) => state.flagged[f.id] === tab && (issue === "All issues" || f.issue.toLowerCase().includes(issue.toLowerCase())) && `${f.name} ${f.id}`.toLowerCase().includes(q.toLowerCase()));

  function act(to: "Sent back" | "Completed") {
    if (!open) return;
    if (to === "Sent back" && !note.trim()) { setErr("Tell the employee what to fix."); return; }
    update((d) => { d.flagged[open.id] = to; });
    setToast(to === "Sent back" ? `Sent back to ${open.name}` : `${open.name}'s IPCR filed`); setOpen(null); setNote(""); setErr("");
  }

  return (
    <>
      <PageHeader title="Flagged Items" subtitle="IPCRs that MyPerf marked as incomplete. Check each one before it is filed." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={(["To review", "Sent back", "Completed"] as Tab[]).map((t) => ({ key: t, label: t, count: count(t) }))} />}
        right={<><Select label="Issue" value={issue} onChange={setIssue} options={["All issues", "Blank", "Weights", "N/A", "Not signed", "Support", "Different"]} /><SearchBox value={q} onChange={setQ} /></>} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Employee</th><th className={th}>Office</th><th className={th}>What MyPerf found</th><th className={th}>Submitted</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title="Nothing to show" message={tab === "To review" ? "All flagged IPCRs were checked." : "No IPCRs in this list yet."} /></td></tr>
            : list.map((f) => (
              <tr key={f.id}>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={f.initials} /><span><span className="block font-semibold text-slate-900">{f.name}</span><span className="text-xs text-slate-500">{f.id}</span></span></span></td>
                <td className={td}>{f.office}</td>
                <td className={td}><span className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-500" /><span><span className="block font-semibold text-slate-900">{f.issue}</span><span className="text-xs text-slate-500">{f.detail}</span></span></span></td>
                <td className={td}><span className="flex items-center gap-2">{f.submitted}{f.late && <Badge tone="yellow">Late</Badge>}</span></td>
                <td className={`${td} text-right`}><Button size="sm" variant="secondary" onClick={() => setOpen(f)}>{tab === "To review" ? "Review" : "View"}</Button></td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Send it back if something is missing. File it if it is complete and correct.</Note>
      <Modal open={!!open} title={open ? `Review ${open.name}'s IPCR` : ""} subtitle={open ? `${open.office} · submitted ${open.submitted}` : ""} onClose={() => setOpen(null)}
        footer={open && state.flagged[open.id] === "To review" && <><Button variant="secondary" onClick={() => act("Sent back")}>Send back</Button><Button onClick={() => act("Completed")}>File IPCR</Button></>}>
        {open && <div className="space-y-4">
          <Alert kind="error"><b>{open.issue}</b> · {open.detail}</Alert>
          {state.flagged[open.id] === "To review" && <Field label="Note to the employee (needed to send back)" error={err}><textarea rows={3} className={`${inputCls} py-2`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Example: Add your accomplishment for R.2 and rate it." /></Field>}
        </div>}
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
