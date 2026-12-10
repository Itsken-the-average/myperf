// OPCR review (PMT) and OPCR approval (Chancellor): list + decision page.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, LoadingState, Modal, Note, PageHeader, Pager, SearchBox, TableCard, Tabs, Toast, Toolbar, inputCls, td, th } from "../../components/ui";
import { OpcrReadTable } from "../../components/OpcrEditTable";
import { useLoading } from "../../lib/useLoading";
import type { OpcrStage } from "../../store/AppStore";

type Who = "PMT" | "Chancellor";
const cfg = {
  PMT: { title: "OPCR Review", sub: "Review each OPCR for priorities and budget, then recommend it to the University Chancellor.", base: "/opcr-review", mine: "PMT review" as OpcrStage, next: "Chancellor approval" as OpcrStage, act: "Recommend to the Chancellor", tabs: [["PMT review", "For review"], ["Chancellor approval", "With the Chancellor"], ["Approved", "Approved"]] as [OpcrStage, string][] },
  Chancellor: { title: "OPCR Approval", sub: "Approve the OPCRs the PMT recommended.", base: "/opcr-approval", mine: "Chancellor approval" as OpcrStage, next: "Approved" as OpcrStage, act: "Approve OPCR", tabs: [["Chancellor approval", "To approve"], ["Approved", "Approved"]] as [OpcrStage, string][] },
};

export default function OpcrReview({ who }: { who: Who }) {
  const c = cfg[who];
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [tab, setTab] = useState<OpcrStage>(c.mine);
  const [q, setQ] = useState("");
  const count = (s: OpcrStage) => state.opcrs.filter((o) => o.stage === s).length;
  const list = state.opcrs.filter((o) => o.stage === tab && o.office.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title={c.title} subtitle={c.sub} />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={c.tabs.map(([k, l]) => ({ key: k, label: l, count: count(k) }))} />} right={<SearchBox value={q} onChange={setQ} placeholder="Search office" />} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Office</th><th className={th}>{who === "PMT" ? "Dean agreed on" : "Recommended on"}</th><th className={th}>Rows</th><th className={th}>Budget (PHP)</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title="Nothing here" message={tab === c.mine ? "No OPCRs are waiting for you right now." : "No OPCRs in this list."} /></td></tr>
            : list.map((o) => (
              <tr key={o.office}>
                <td className={td}><span className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span><span><span className="block font-semibold">{o.office}</span><span className="text-xs text-slate-500">{o.code}</span></span></span></td>
                <td className={td}>{o.lastSaved}</td>
                <td className={td}>{o.rows.length} rows</td>
                <td className={td}>{o.budget.toLocaleString("en-PH")}</td>
                <td className={`${td} text-right`}><Button size="sm" variant="secondary" onClick={() => navigate(`${c.base}/${encodeURIComponent(o.office)}`)}>{tab === c.mine ? "Review" : "View"}</Button></td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>{who === "PMT" ? "The OME sends each OPCR here after the office's Dean agrees to it." : "The PMT reviews each OPCR for priorities and budget before it comes to you."}</Note>
    </>
  );
}

export function OpcrDecision({ who }: { who: Who }) {
  const c = cfg[who];
  const { office = "" } = useParams();
  const { state, update } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [confirm, setConfirm] = useState(false);
  const [ret, setRet] = useState(false);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const opcr = state.opcrs.find((o) => o.office === office);
  if (loading) return <LoadingState />;
  if (!opcr) return <Card><ErrorState title="Office not found" message="There is no OPCR for this office." action={<Button onClick={() => navigate(c.base)}>Back</Button>} /></Card>;
  const mine = opcr.stage === c.mine;
  const sec = (s: string) => opcr.rows.filter((r) => r.section === s).reduce((a, r) => a + r.weight, 0);
  const weightsOk = sec("Strategic") === 40 && sec("Core") === 40 && sec("Support") === 20;
  return (
    <>
      <PageHeader back={{ to: c.base, label: c.title }} title={`${office} OPCR`} subtitle={`${opcr.code} · Budget PHP ${opcr.budget.toLocaleString("en-PH")}`}
        actions={mine && <><Button variant="secondary" onClick={() => setRet(true)}>Return for revision</Button><Button onClick={() => setConfirm(true)}>{c.act}</Button></>} />
      <div className="space-y-4">
        {!mine && <Alert kind="info">Status: {opcr.stage}.</Alert>}
        {mine && <Card><p className="font-semibold text-slate-900">{who === "PMT" ? "What the PMT checks" : "Before you approve"}</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li>Targets follow the MSUN Roadmap priorities and are numbers that can be measured.</li>
            <li className="flex flex-wrap items-center gap-2">Weights are {sec("Strategic")}% / {sec("Core")}% / {sec("Support")}% <Badge tone={weightsOk ? "green" : "yellow"}>{weightsOk ? "Matches 40 / 40 / 20" : "Check weights"}</Badge></li>
            <li>Each row has a budget that fits the office budget.</li>
          </ul></Card>}
        <OpcrReadTable rows={opcr.rows} />
      </div>
      <ConfirmDialog open={confirm} title={`${c.act}?`} confirmLabel="Yes" cancelLabel="Cancel"
        message={who === "PMT" ? `${office}'s OPCR goes to the University Chancellor for approval.` : `Once approved, ${office}'s faculty can see it and the Dean can start cascading IPCRs.`}
        onCancel={() => setConfirm(false)} onConfirm={() => {
          update((d) => {
            const o = d.opcrs.find((x) => x.office === office)!; o.stage = c.next; o.lastSaved = "Today";
            if (who === "PMT") pushNotice(d, "Chancellor", `The PMT recommended the ${office} OPCR`, "Ready for your approval", "file");
            else pushNotice(d, "OME", `${office} OPCR is approved`, "Approved by the University Chancellor", "check");
          });
          setConfirm(false); setToast(who === "PMT" ? "Recommended to the Chancellor" : "OPCR approved"); setTimeout(() => navigate(c.base), 900);
        }} />
      <Modal open={ret} title="Return for revision" subtitle="The OPCR goes back to the OME with your note." onClose={() => setRet(false)}
        footer={<><Button variant="secondary" onClick={() => setRet(false)}>Cancel</Button><Button variant="danger" onClick={() => {
          if (!note.trim()) return setErr("Say what needs to change.");
          update((d) => { const o = d.opcrs.find((x) => x.office === office)!; o.stage = "OME check"; pushNotice(d, "OME", `${who === "PMT" ? "The PMT" : "The Chancellor"} returned the ${office} OPCR`, note, "undo"); });
          setRet(false); setToast("Returned to the OME"); setTimeout(() => navigate(c.base), 900);
        }}>Return OPCR</Button></>}>
        <Field label="What needs to change?" required error={err}><textarea rows={4} className={`${inputCls} py-2`} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
