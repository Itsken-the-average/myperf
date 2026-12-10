// PMT dashboard: OPCRs for the review meeting, what the PMT checks, and progress.
import { useNavigate } from "react-router-dom";
import { Building2, ListChecks } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { Button, Card, DateCard, EmptyState, LoadingState, PageHeader, ProgressCard } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function PmtDashboard() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const mine = state.opcrs.filter((o) => o.stage === "PMT review");
  const n = (s: string[]) => state.opcrs.filter((o) => s.includes(o.stage)).length;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Welcome. Here is what needs the PMT's decision." />
      {loading ? <LoadingState /> : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <h2 className="font-semibold text-slate-900">OPCRs for the review meeting</h2>
              <p className="text-xs text-slate-500">Finalized by the OME and agreed by each Dean.</p>
              {mine.length === 0 ? <EmptyState title="No OPCRs to review" message="OPCRs finalized by the OME show here." /> : (
                <ul className="mt-3 divide-y divide-slate-100">{mine.map((o) => (
                  <li key={o.office} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span>
                    <span className="flex-1"><span className="block text-sm font-semibold">{o.office} OPCR</span><span className="text-xs text-slate-500">Agreed by its Dean on {o.lastSaved} · {o.rows.length} rows</span></span>
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/opcr-review/${encodeURIComponent(o.office)}`)}>Review</Button>
                  </li>))}</ul>
              )}
            </Card>
            <Card>
              <div className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><ListChecks className="h-4 w-4" /></span><p className="font-semibold text-slate-900">What the PMT checks in each OPCR</p></div>
              <p className="mt-3 text-sm text-slate-600">Targets follow the MSUN Roadmap priorities and are numbers that can be measured. Each row has a budget that fits, and the weights add up to 40% / 40% / 20%. Then the PMT recommends it to the University Chancellor for approval.</p>
            </Card>
          </div>
          <div className="space-y-4">
            <DateCard title="PMT review meeting" date="July 8, 2026" left="2 days left" note="Review the OPCRs before it" />
            <ProgressCard title="Office OPCRs" subtitle={`${state.opcrs.length} offices · July to December 2026`} parts={[
              { label: "Approved by the Chancellor", value: n(["Approved"]), color: "bg-emerald-600" },
              { label: "For your review", value: n(["PMT review"]), color: "bg-brand-500/60" },
              { label: "With the Chancellor", value: n(["Chancellor approval"]), color: "bg-amber-400" },
              { label: "Still with the OME or Dean", value: n(["Not started", "OME draft", "Dean review", "OME check"]), color: "bg-slate-200" },
            ]} />
          </div>
        </div>
      )}
    </>
  );
}
