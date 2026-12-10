// Appeals (PMT): rating appeals forwarded by the OHRM. The PMT decision is final.
import { useState } from "react";
import { useStore, pushNotice } from "../../store/AppStore";
import type { Appeal } from "../../data";
import { Alert, Avatar, Badge, Button, Card, EmptyState, Field, LoadingState, Modal, Note, PageHeader, Pager, SearchBox, TableCard, Tabs, Toast, Toolbar, inputCls, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function PmtAppeals() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<"PMT" | "Decided">("PMT");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Appeal | null>(null);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const ratingAppeals = state.appeals.filter((a) => a.type === "Rating appeal");
  const count = (t: "PMT" | "Decided") => ratingAppeals.filter((a) => a.stage === t).length;
  const list = ratingAppeals.filter((a) => a.stage === tab && `${a.name} ${a.id}`.toLowerCase().includes(q.toLowerCase()));

  function decide(grant: boolean) {
    if (!open) return;
    if (!note.trim()) return setErr("Write the reason for the decision.");
    update((d) => {
      const x = d.appeals.find((y) => y.id === open.id && y.type === open.type)!;
      x.stage = "Decided"; x.decision = grant ? "Granted · rating reviewed" : "Denied · rating stays";
      pushNotice(d, "OHRM", `The PMT decided ${open.name}'s appeal`, x.decision, "gavel");
      if (open.id === "20240001") pushNotice(d, "Faculty", "The PMT decided your appeal", x.decision, "gavel");
    });
    setOpen(null); setNote(""); setErr(""); setToast(grant ? "Appeal granted" : "Appeal denied");
  }

  return (
    <>
      <PageHeader title="Appeals" subtitle="Rating appeals forwarded by the OHRM. Decide each one within one month. The PMT decision is final." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={[{ key: "PMT", label: "To decide", count: count("PMT") }, { key: "Decided", label: "Decided", count: count("Decided") }]} />} right={<SearchBox value={q} onChange={setQ} />} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Employee</th><th className={th}>Office</th><th className={th}>Asks to review</th><th className={th}>Filed</th><th className={`${th} text-right`}>{tab === "PMT" ? "Action" : "Decision"}</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title={tab === "PMT" ? "No appeals to decide" : "No decisions yet"} message="The OHRM forwards each appeal after checking it was filed within 10 days." /></td></tr>
            : list.map((a) => (
              <tr key={a.id}>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={a.initials} /><span><span className="block font-semibold">{a.name}</span><span className="text-xs text-slate-500">{a.id}</span></span></span></td>
                <td className={td}>{a.office}</td>
                <td className={td}><span className="block">{a.note}</span><span className="text-xs text-slate-500">{a.detail}</span></td>
                <td className={td}>{a.filed}</td>
                <td className={`${td} text-right`}>{tab === "PMT" ? <Button size="sm" variant="secondary" onClick={() => setOpen(a)}>Review</Button> : <Badge tone={a.decision?.startsWith("Granted") ? "green" : "gray"}>{a.decision}</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>The OHRM forwards each appeal after checking it was filed within 10 days.</Note>
      <Modal open={!!open} title="Decide appeal" subtitle={open ? `${open.name} · ${open.office}` : ""} onClose={() => setOpen(null)}
        footer={<><Button variant="secondary" onClick={() => decide(false)}>Deny</Button><Button onClick={() => decide(true)}>Grant</Button></>}>
        {open && <div className="space-y-4">
          <Alert kind="info"><b>{open.detail}</b> · {open.note}</Alert>
          <Field label="Reason for the decision" required error={err}><textarea rows={3} className={`${inputCls} py-2`} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        </div>}
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
