// Check OPCRs: after the Dean sends an OPCR back, the OME checks the edits and finalizes it for the PMT.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Button, Card, ConfirmDialog, EmptyState, ErrorState, LoadingState, Note, PageHeader, Pager, SearchBox, TableCard, Tabs, Toast, Toolbar, td, th } from "../../components/ui";
import { OpcrReadTable } from "../../components/OpcrEditTable";
import { useLoading } from "../../lib/useLoading";

type Tab = "OME check" | "Dean review" | "PMT review";

export default function CheckOpcrs() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("OME check");
  const [q, setQ] = useState("");
  const count = (t: Tab) => state.opcrs.filter((o) => o.stage === t).length;
  const list = state.opcrs.filter((o) => o.stage === tab && o.office.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Check OPCRs" subtitle="Check each OPCR after its Dean sends it back, finalize it, then follow it to the PMT." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={[{ key: "OME check", label: "To check", count: count("OME check") }, { key: "Dean review", label: "With the Dean", count: count("Dean review") }, { key: "PMT review", label: "With the PMT", count: count("PMT review") }]} />} right={<SearchBox value={q} onChange={setQ} placeholder="Search office" />} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Office</th><th className={th}>Last update</th><th className={th}>Dean's edits</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={4}><EmptyState title="Nothing here" message={tab === "OME check" ? "No OPCRs are waiting for your check." : "No OPCRs in this list right now."} /></td></tr>
            : list.map((o) => (
              <tr key={o.office}>
                <td className={td}><span className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span><span><span className="block font-semibold">{o.office}</span><span className="text-xs text-slate-500">{o.code}</span></span></span></td>
                <td className={td}>{o.lastSaved}</td>
                <td className={td}>{o.editedRows ? `${o.editedRows} row${o.editedRows > 1 ? "s" : ""} edited` : "No edits"}</td>
                <td className={`${td} text-right`}><Button size="sm" variant="secondary" onClick={() => navigate(`/check-opcrs/${encodeURIComponent(o.office)}`)}>{tab === "OME check" ? "Check" : "View"}</Button></td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Changes you make are shown to the Dean, who then agrees or asks you to revise.</Note>
    </>
  );
}

export function CheckOpcrDetail() {
  const { office = "" } = useParams();
  const { state, update } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");
  const opcr = state.opcrs.find((o) => o.office === office);
  if (loading) return <LoadingState />;
  if (!opcr) return <Card><ErrorState title="Office not found" message="There is no OPCR for this office." action={<Button onClick={() => navigate("/check-opcrs")}>Back to Check OPCRs</Button>} /></Card>;
  const canFinalize = opcr.stage === "OME check";
  return (
    <>
      <PageHeader back={{ to: "/check-opcrs", label: "Check OPCRs" }} title={`Check ${office} OPCR`} subtitle={`${opcr.code} · July to December 2026`}
        actions={canFinalize && <Button onClick={() => setConfirm(true)}>Finalize and send to the PMT</Button>} />
      <div className="space-y-4">
        {canFinalize ? <Alert kind="info">The Dean edited {opcr.editedRows} row(s), shown in blue. The Dean agreed to these edits on June 30, 2026.</Alert> : <Alert kind="info">Status: {opcr.stage}.</Alert>}
        <OpcrReadTable rows={opcr.rows} showEdited />
      </div>
      <ConfirmDialog open={confirm} title="Finalize this OPCR?" confirmLabel="Yes, finalize" cancelLabel="Not yet" message="It goes to the PMT for its review of priorities and budget."
        onCancel={() => setConfirm(false)} onConfirm={() => {
          update((d) => { const o = d.opcrs.find((x) => x.office === office)!; o.stage = "PMT review"; o.rows.forEach((r) => (r.edited = false)); o.editedRows = 0; o.lastSaved = "Today"; pushNotice(d, "PMT", `${office} OPCR is ready for review`, "Finalized by the OME", "file"); });
          setConfirm(false); setToast("Sent to the PMT"); setTimeout(() => navigate("/check-opcrs"), 900);
        }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
