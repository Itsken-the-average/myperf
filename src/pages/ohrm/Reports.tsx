// Reports: validate office ratings (cap check), release ratings, and generate SPMS reports.
import { useState } from "react";
import { Award, BarChart3, CheckCircle2, ClipboardList, Table2, ChevronRight } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { performers } from "../../data";
import { adjectival } from "../../lib/rating";
import { Alert, Badge, Button, Card, ConfirmDialog, LoadingState, Modal, Note, PageHeader, Toast } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

type Report = "status" | "summary" | "office" | "top";

export default function Reports() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [release, setRelease] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [toast, setToast] = useState("");
  const ready = state.officeRatings.filter((o) => !o.validated);
  const allValid = ready.length === 0;
  const released = state.ipcrStatus === "Released";

  const cards: { key: Report; title: string; sub: string; icon: typeof ClipboardList }[] = [
    { key: "status", title: "Status report", sub: "Submissions per office", icon: ClipboardList },
    { key: "summary", title: "Summary list of ratings", sub: "Official layout (Annex F)", icon: Table2 },
    { key: "office", title: "Office performance", sub: "Office rating vs. individuals", icon: BarChart3 },
    { key: "top", title: "Top performers", sub: "For the PMT, due March 15", icon: Award },
  ];

  return (
    <>
      <PageHeader title="Reports" subtitle="Validate the ratings of each office, then generate the SPMS reports." />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((c) => (
              <Card key={c.key}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><c.icon className="h-5 w-5" /></span>
                <p className="mt-3 font-semibold text-slate-900">{c.title}</p><p className="text-xs text-slate-500">{c.sub}</p>
                <button type="button" onClick={() => setReport(c.key)} className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">Generate <ChevronRight className="h-4 w-4" /></button>
              </Card>
            ))}
          </div>
          <Card pad={false}>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div><h2 className="font-semibold text-slate-900">Validate ratings</h2><p className="text-xs text-slate-500">First semester, SY 2026–2027 · Office ratings come from the OME</p></div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" disabled={allValid} onClick={() => setConfirm("ALL")}>Validate all ready ({ready.length})</Button>
                <Button disabled={!allValid || released} onClick={() => setRelease(true)}>{released ? "Ratings released" : "Release ratings"}</Button>
              </div>
            </div>
            <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-y border-slate-200 text-xs text-slate-500"><tr><th className="px-4 py-3">Office</th><th className="px-4 py-3">Office rating</th><th className="px-4 py-3">Average of individuals</th><th className="px-4 py-3">Rated</th><th className="px-4 py-3">Cap check</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {state.officeRatings.map((o) => {
                  const within = o.ipcrAverage <= o.officeRating;
                  return (
                    <tr key={o.office}>
                      <td className="px-4 py-3 font-semibold">{o.office}</td>
                      <td className="px-4 py-3 font-bold">{o.officeRating.toFixed(2)}</td>
                      <td className="px-4 py-3">{o.ipcrAverage.toFixed(2)}</td>
                      <td className="px-4 py-3">{o.rated}</td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 ${within ? "text-emerald-700" : "text-red-600"}`}><CheckCircle2 className="h-4 w-4" />{within ? "Within the cap" : "Above the cap"}</span></td>
                      <td className="px-4 py-3"><Badge tone={o.validated ? "green" : "blue"}>{o.validated ? "Validated" : "Ready to validate"}</Badge></td>
                      <td className="px-4 py-3 text-right">{o.validated ? "—" : <Button size="sm" variant="secondary" onClick={() => setConfirm(o.office)}>Validate</Button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
            <div className="px-4 pb-4"><Note>SPMS rule: the average of the individual ratings cannot be higher than the office rating.</Note></div>
          </Card>
          {released && <Alert kind="success">Ratings were released. Employees can now see their final IPCR rating.</Alert>}
        </div>
      )}
      <ConfirmDialog open={!!confirm} title="Validate ratings?" confirmLabel="Yes, validate" cancelLabel="Cancel"
        message={confirm === "ALL" ? `Validate ${ready.length} office(s)? Each one is within the cap.` : `Validate ${confirm}'s ratings? The average of individuals is within the cap.`}
        onCancel={() => setConfirm(null)} onConfirm={() => { update((d) => d.officeRatings.forEach((o) => { if (confirm === "ALL" || o.office === confirm) o.validated = true; })); setToast("Ratings validated"); setConfirm(null); }} />
      <ConfirmDialog open={release} title="Release ratings to employees?" confirmLabel="Yes, release" cancelLabel="Cancel"
        message="Every employee will see their final IPCR rating. The 10-day appeal window starts today."
        onCancel={() => setRelease(false)} onConfirm={() => {
          update((d) => {
            if (["Sent to the OHRM", "Validated"].includes(d.ipcrStatus)) d.ipcrStatus = "Released";
            pushNotice(d, "Faculty", "Your rating is out", "First semester rating is released", "chart");
            pushNotice(d, "Chancellor", "The OHRM released the first semester ratings", "4 offices · 106 employees rated", "chart");
          });
          setRelease(false); setToast("Ratings released");
        }} />
      <Modal wide open={!!report} title={cards.find((c) => c.key === report)?.title ?? ""} subtitle="First semester, SY 2026–2027" onClose={() => setReport(null)}
        footer={<><Button variant="secondary" onClick={() => setReport(null)}>Close</Button><Button onClick={() => window.print()}>Print / Save as PDF</Button></>}>
        <div className="overflow-x-auto">
          {report === "top" ? (
            <table className="w-full text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="py-2">Rank</th><th>Name</th><th>Office</th><th className="text-right">Rating</th></tr></thead>
              <tbody className="divide-y divide-slate-100">{performers.filter((p) => p.teaching).map((p) => <tr key={p.name}><td className="py-2">{p.rank}</td><td>{p.name}</td><td>{p.office}</td><td className="text-right font-semibold">{p.rating.toFixed(2)}</td></tr>)}</tbody></table>
          ) : (
            <table className="w-full text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="py-2">Office</th><th>{report === "status" ? "Submitted" : "Office rating"}</th><th>{report === "status" ? "Not yet" : "Average of individuals"}</th><th>Adjectival</th></tr></thead>
              <tbody className="divide-y divide-slate-100">{state.officeRatings.map((o, i) => <tr key={o.office}><td className="py-2 font-semibold">{o.office}</td><td>{report === "status" ? [36, 30, 22, 18][i] : o.officeRating.toFixed(2)}</td><td>{report === "status" ? [4, 10, 18, 22][i] : o.ipcrAverage.toFixed(2)}</td><td>{adjectival(o.ipcrAverage)}</td></tr>)}</tbody></table>
          )}
        </div>
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
