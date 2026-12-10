// OME dashboard: OPCRs to check, the PMT meeting date and progress of office OPCRs.
import { Link, useNavigate } from "react-router-dom";
import { Building2, FileText } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { Button, Card, DateCard, EmptyState, LoadingState, PageHeader, ProgressCard } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function OmeDashboard() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const toCheck = state.opcrs.filter((o) => o.stage === "OME check");
  const n = (s: string[]) => state.opcrs.filter((o) => s.includes(o.stage)).length;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Welcome. Here is where the offices' OPCRs and assessments stand." />
      {loading ? <LoadingState /> : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <h2 className="font-semibold text-slate-900">OPCRs to check</h2>
              <p className="text-xs text-slate-500">Check the Dean's edits, finalize, then send to the PMT.</p>
              {toCheck.length === 0 ? <EmptyState title="Nothing to check" message="OPCRs sent back by Deans show here." /> : (
                <ul className="mt-3 divide-y divide-slate-100">{toCheck.map((o) => (
                  <li key={o.office} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span>
                    <span className="flex-1"><span className="block text-sm font-semibold">{o.office} OPCR</span><span className="text-xs text-slate-500">Sent back by the Dean · {o.editedRows} rows edited</span></span>
                    <span className="text-xs text-slate-500">{o.lastSaved}</span>
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/check-opcrs/${encodeURIComponent(o.office)}`)}>Check</Button>
                  </li>))}
                </ul>
              )}
            </Card>
            <Card>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><FileText className="h-5 w-5" /></span>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">OPCR template released by the OHRM</p>
                  <p className="text-xs text-slate-500">MSUN-OHRM-OPCR-01-2026-REV000 · released June 15, 2026</p>
                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-slate-600"><span>Enter each office's draft from the APCR.</span><Link to="/opcr-entry" className="font-semibold text-brand-600 hover:underline">Open OPCR Entry</Link></div>
                </div>
              </div>
            </Card>
          </div>
          <div className="space-y-4">
            <DateCard title="PMT review meeting" date="July 8, 2026" left="13 days left" note="Finalize OPCRs before it" />
            <ProgressCard title="Office OPCRs" subtitle={`${state.opcrs.length} offices · July to December 2026`} parts={[
              { label: "With the PMT or approved", value: n(["PMT review", "Chancellor approval", "Approved"]), color: "bg-emerald-600" },
              { label: "With the Dean", value: n(["Dean review"]), color: "bg-brand-500/60" },
              { label: "To check", value: n(["OME check"]), color: "bg-amber-400" },
              { label: "Draft or not started", value: n(["OME draft", "Not started"]), color: "bg-slate-200" },
            ]} />
          </div>
        </div>
      )}
    </>
  );
}
