// Dean dashboard: faculty requests, the OPCR, agreement deadline and cascading progress.
import { Link, useNavigate } from "react-router-dom";
import { FileText, Hand, Pencil } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { Button, Card, DateCard, EmptyState, LoadingState, PageHeader, ProgressCard } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function DeanDashboard() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const pending = state.requests.filter((r) => r.status === "pending");
  const counts = Object.values(state.cascade);
  const agreed = counts.filter((c) => c === "Agreed").length + 11;
  const waiting = counts.filter((c) => c === "Waiting for faculty").length + 18;
  const notPrepared = counts.filter((c) => c === "Not prepared").length + 3;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Welcome. Here is where Office A's IPCRs stand." />
      {loading ? <LoadingState /> : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <h2 className="font-semibold text-slate-900">Requests from faculty</h2>
              <p className="text-xs text-slate-500">Approve task picks and answer change requests before faculty agree.</p>
              {pending.length === 0 ? <EmptyState title="No requests to review" message="New task picks and target changes from faculty will show here." /> : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {pending.slice(0, 4).map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500">{r.type === "Task pick" ? <Hand className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900">{r.name} {r.type === "Task pick" ? "chose an open task" : "asked to change a target"}</span>
                        <span className="block text-xs text-slate-500">{r.title} · {r.detail}</span>
                      </span>
                      <span className="text-xs text-slate-500">{r.sent}</span>
                      <Button size="sm" variant="secondary" onClick={() => navigate("/requests")}>Review</Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><FileText className="h-5 w-5" /></span>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">Office A OPCR is approved</p>
                  <p className="text-xs text-slate-500">MSUN-OFA-OPCR-01-2026-REV00 · approved by the University Chancellor on July 15, 2026</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                    <span>8 major final outputs · 1 open task for faculty to choose</span>
                    <Link to="/office-opcr" className="font-semibold text-brand-600 hover:underline">View OPCR</Link>
                  </div>
                </div>
              </div>
            </Card>
          </div>
          <div className="space-y-4">
            <DateCard title="Faculty agree to their IPCR by" date="July 31, 2026" left="6 days left" note="Then targets are locked" />
            <ProgressCard title="Office A IPCRs" subtitle="40 faculty and staff" parts={[
              { label: "Agreed", value: agreed, color: "bg-emerald-600" },
              { label: "Waiting for faculty", value: waiting, color: "bg-brand-500/60" },
              { label: "Not prepared yet", value: notPrepared, color: "bg-slate-200" },
            ]} action={<Button variant="secondary" className="w-full" onClick={() => navigate("/cascade")}>Continue cascading</Button>} />
          </div>
        </div>
      )}
    </>
  );
}
