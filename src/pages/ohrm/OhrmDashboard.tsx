// OHRM dashboard: real-time IPCR submission status for the semester.
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, CheckCircle2, Clock, Flag, MessageSquare, ChevronRight } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { officeSubmissionChart } from "../../data";
import { Badge, Button, Card, LoadingState, PageHeader } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function OhrmDashboard() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const flagged = Object.values(state.flagged).filter((f) => f === "To review").length + 6;
  const appeals = state.appeals.filter((a) => a.stage === "OHRM").length;
  const stats = [
    { label: "Submitted", value: 106, note: "of 160 employees", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600", link: "View submissions", to: "/submissions" },
    { label: "Not yet submitted", value: 54, note: "Reminders can be sent", icon: Clock, color: "bg-amber-50 text-amber-600", link: "Send reminder", to: "/submissions" },
    { label: "Flagged items", value: flagged, note: "Incomplete IPCRs to check", icon: Flag, color: "bg-red-50 text-red-600", link: "Review flagged items", to: "/flagged" },
    { label: "Appeals", value: appeals, note: "Appeals and late reasons waiting", icon: MessageSquare, color: "bg-brand-50 text-brand-600", link: "Review appeals", to: "/appeals" },
  ];
  const max = 40;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Real-time IPCR submission status for this semester." />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((s) => (
              <Card key={s.label}>
                <div className="flex items-start justify-between"><p className="text-sm text-slate-500">{s.label}</p><span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${s.color}`}><s.icon className="h-4 w-4" /></span></div>
                <p className="mt-1 text-3xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500">{s.note}</p>
                <Link to={s.to} className="mt-3 inline-flex min-h-10 items-center gap-1 border-t border-slate-100 pt-2 text-sm font-semibold text-brand-600 hover:underline">{s.link} <ChevronRight className="h-4 w-4" /></Link>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="font-semibold text-slate-900">Submission status by office</h2><p className="flex items-center gap-1.5 text-xs text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Updates automatically</p></div>
                <div className="flex gap-4 text-xs text-slate-500"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-600" />Submitted</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-200" />Not yet submitted</span></div>
              </div>
              <div className="mt-6 grid grid-cols-4 gap-3" role="img" aria-label="Bar chart of submitted and not yet submitted IPCRs per office">
                {officeSubmissionChart.map((o) => (
                  <div key={o.office} className="flex flex-col items-center">
                    <div className="flex h-44 items-end gap-1.5">
                      <div className="w-6 rounded-t bg-brand-600 sm:w-8" style={{ height: `${(o.submitted / max) * 100}%` }} title={`${o.submitted} submitted`} />
                      <div className="w-6 rounded-t bg-slate-200 sm:w-8" style={{ height: `${(o.notYet / max) * 100}%` }} title={`${o.notYet} not yet`} />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-800">{o.office}</p>
                    <div className="mt-1"><Badge tone={o.ok ? "green" : "red"}>{o.label}</Badge></div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <div className="flex items-start justify-between"><p className="font-semibold text-slate-900">Next IPCR deadline</p><span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><CalendarDays className="h-4 w-4" /></span></div>
              <p className="mt-3 text-3xl font-bold text-brand-600">{state.deadlines.ipcrPosted && state.deadlines.ipcrDate ? state.deadlines.ipcrDate : "January 5"}</p>
              <p className="mt-1 font-semibold text-slate-800">First semester</p>
              <p className="text-xs text-slate-500">Set once per semester</p>
              <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 text-sm"><span className="font-semibold">28 days left</span><span className="text-xs text-slate-500">Jan 5</span></div>
              <Button variant="secondary" className="mt-4 w-full" onClick={() => navigate("/deadlines")}>Change deadline</Button>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
