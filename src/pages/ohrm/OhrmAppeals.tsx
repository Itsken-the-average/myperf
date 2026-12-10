// Appeals (OHRM): rating appeals go to the PMT; late-submission reasons are checked here.
import { useState } from "react";
import { useStore, pushNotice } from "../../store/AppStore";
import type { Appeal } from "../../data";
import { Alert, Avatar, Badge, Button, Card, EmptyState, LoadingState, Modal, Note, PageHeader, Pager, SearchBox, Select, TableCard, Tabs, Toast, Toolbar, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

type Tab = "OHRM" | "PMT" | "Decided";

export default function OhrmAppeals() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("OHRM");
  const [type, setType] = useState("All types");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Appeal | null>(null);
  const [toast, setToast] = useState("");
  const count = (t: Tab) => state.appeals.filter((a) => a.stage === t).length;
  const list = state.appeals.filter((a) => a.stage === tab && (type === "All types" || a.type === type) && `${a.name} ${a.id}`.toLowerCase().includes(q.toLowerCase()));

  function decide(a: Appeal, action: "forward" | "accept" | "reject") {
    update((d) => {
      const x = d.appeals.find((y) => y.id === a.id && y.type === a.type)!;
      if (action === "forward") { x.stage = "PMT"; pushNotice(d, "PMT", `The OHRM forwarded ${a.name}'s appeal`, `${a.office} · decide within one month`, "gavel"); }
      else { x.stage = "Decided"; x.decision = action === "accept" ? "Late reason accepted" : "Late reason not accepted"; }
    });
    setToast(action === "forward" ? "Appeal forwarded to the PMT" : action === "accept" ? "Late reason accepted" : "Late reason not accepted");
    setOpen(null);
  }

  return (
    <>
      <PageHeader title="Appeals" subtitle="Rating appeals go to the PMT through the OHRM. Reasons for late submission are checked by the OHRM." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={[{ key: "OHRM", label: "To act on", count: count("OHRM") }, { key: "PMT", label: "With PMT", count: count("PMT") }, { key: "Decided", label: "Decided", count: count("Decided") }]} />}
        right={<><Select label="Type" value={type} onChange={setType} options={["All types", "Rating appeal", "Late submission"]} /><SearchBox value={q} onChange={setQ} /></>} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Employee</th><th className={th}>Type</th><th className={th}>Details</th><th className={th}>Filed</th><th className={`${th} text-right`}>{tab === "Decided" ? "Decision" : "Action"}</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title="No appeals here" message="Appeals and late-submission reasons show here when employees file them." /></td></tr>
            : list.map((a) => (
              <tr key={`${a.id}-${a.type}`}>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={a.initials} /><span><span className="block font-semibold text-slate-900">{a.name}</span><span className="text-xs text-slate-500">{a.id} · {a.office}</span></span></span></td>
                <td className={td}><Badge tone={a.type === "Rating appeal" ? "blue" : "yellow"}>{a.type}</Badge></td>
                <td className={td}><span className="block font-semibold text-slate-900">{a.detail}</span><span className="text-xs text-slate-500">{a.note}</span></td>
                <td className={td}>{a.filed}</td>
                <td className={`${td} text-right`}>{tab === "Decided" ? <span className="text-xs font-semibold text-slate-700">{a.decision}</span> : tab === "PMT" ? <Badge tone="gray">Waiting for PMT</Badge> : <Button size="sm" variant="secondary" onClick={() => setOpen(a)}>Review</Button>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Rating appeals are filed within 10 days of receiving the final IPCR. The PMT decides within one month.</Note>
      <Modal open={!!open} title={open?.type === "Rating appeal" ? "Rating appeal" : "Late submission reason"} subtitle={open ? `${open.name} · ${open.office} · filed ${open.filed}` : ""} onClose={() => setOpen(null)}
        footer={open && (open.type === "Rating appeal"
          ? <><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button onClick={() => decide(open, "forward")}>Forward to PMT</Button></>
          : <><Button variant="secondary" onClick={() => decide(open, "reject")}>Do not accept</Button><Button onClick={() => decide(open, "accept")}>Accept reason</Button></>)}>
        {open && <div className="space-y-3 text-sm">
          <div className="rounded-lg bg-slate-50 p-3"><p className="font-semibold">{open.detail}</p><p className="text-slate-600">{open.note}</p></div>
          {open.type === "Rating appeal" ? <Alert kind="info">Filed within the 10-day window. Forwarding sends it to the PMT, whose decision is final.</Alert> : <Alert kind="info">Accepted late reasons keep the employee eligible for the top performers list.</Alert>}
        </div>}
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
