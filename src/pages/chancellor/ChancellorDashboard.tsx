// Chancellor dashboard: OPCRs to approve, the approval date, and office OPCR progress.
import { useNavigate } from "react-router-dom";
import { Building2, Users } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { Button, Card, DateCard, EmptyState, LoadingState, PageHeader, ProgressCard } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function ChancellorDashboard() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const mine = state.opcrs.filter((o) => o.stage === "Chancellor approval");
  const n = (s: string[]) => state.opcrs.filter((o) => s.includes(o.stage)).length;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Welcome. Here is what needs your approval." />
      {loading ? <LoadingState /> : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <h2 className="font-semibold text-slate-900">OPCRs to approve</h2>
              <p className="text-xs text-slate-500">Reviewed by the PMT for priorities and budget.</p>
              {mine.length === 0 ? <EmptyState title="No OPCRs to approve" message="OPCRs recommended by the PMT show here." /> : (
                <ul className="mt-3 divide-y divide-slate-100">{mine.map((o) => (
                  <li key={o.office} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span>
                    <span className="flex-1"><span className="block text-sm font-semibold">{o.office} OPCR</span><span className="text-xs text-slate-500">Recommended by the PMT · {o.rows.length} rows</span></span>
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/opcr-approval/${encodeURIComponent(o.office)}`)}>Review</Button>
                  </li>))}</ul>
              )}
            </Card>
            <Card>
              <div className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Users className="h-4 w-4" /></span><p className="font-semibold text-slate-900">Why faculty are waiting on this</p></div>
              <p className="mt-3 text-sm text-slate-600">Once you approve an office's OPCR, its faculty can see it and pick tasks, and its Dean can start cascading the IPCRs.</p>
            </Card>
          </div>
          <div className="space-y-4">
            <DateCard title="OPCR approval" date="July 15, 2026" left="2 days left" note="Then the IPCRs can start" />
            <ProgressCard title="Office OPCRs" subtitle={`${state.opcrs.length} offices · July to December 2026`} parts={[
              { label: "Approved by you", value: n(["Approved"]), color: "bg-emerald-600" },
              { label: "To approve", value: n(["Chancellor approval"]), color: "bg-brand-500/60" },
              { label: "Still with the PMT or OME", value: n(["Not started", "OME draft", "Dean review", "OME check", "PMT review"]), color: "bg-slate-200" },
            ]} />
          </div>
        </div>
      )}
    </>
  );
}
