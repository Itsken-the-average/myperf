// My Rating: the final IPCR rating after the OHRM releases it, plus the appeal window.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Badge, Button, Card, EmptyState, Field, LoadingState, Modal, PageHeader, Tabs, Toast, inputCls } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { adjectival, average, fmt2, fmt3, finalRating, score } from "../../lib/rating";
import { useLoading } from "../../lib/useLoading";

export default function MyRating() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<"ratings" | "feedback">("ratings");
  const [appeal, setAppeal] = useState(false);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const rows = state.ipcrRows;
  const total = finalRating(rows, (i) => rows[i].dean);
  const appealed = state.appeals.some((a) => a.id === "20240001");

  if (loading) return <><PageHeader title="My Rating" /><LoadingState /></>;

  if (state.ipcrStatus !== "Released") {
    return (
      <>
        <PageHeader title="My Rating" subtitle="Your final IPCR rating for July to December 2026." />
        <Card><EmptyState title="Your rating is not released yet" message="Your Dean rates your IPCR first, then the OHRM validates and releases it. You will get a notification."
          action={<Link to="/dashboard" className="inline-flex min-h-12 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Back to Dashboard</Link>} /></Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="My Rating" subtitle="Your final IPCR rating for July to December 2026."
        actions={<Button variant="secondary" onClick={() => window.print()}>Download PDF</Button>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
            <div>
              <p className="text-xs text-slate-500">Final average rating</p>
              <p className="mt-1 flex items-center gap-3"><span className="text-4xl font-bold text-slate-900">{total.toFixed(2)}</span><Badge tone="green">{adjectival(total)}</Badge></p>
            </div>
            <div><p className="text-xs text-slate-500">Rated by your Dean</p><p className="font-semibold">January 8, 2027</p></div>
            <div><p className="text-xs text-slate-500">Released by the OHRM</p><p className="font-semibold">February 5, 2027</p></div>
          </div>
        </Card>
        <Card>
          <p className="font-semibold text-slate-900">Appeal</p>
          <p className="mt-1 text-sm text-slate-500">You can appeal until February 15, 2027 (10 days after release).</p>
          <Button variant="secondary" className="mt-3" disabled={appealed} onClick={() => setAppeal(true)}>{appealed ? "Appeal sent" : "Appeal this rating"}</Button>
        </Card>
      </div>
      <div className="my-4"><Tabs value={tab} onChange={setTab} tabs={[{ key: "ratings", label: "Ratings" }, { key: "feedback", label: "Feedback from your Dean" }]} /></div>
      {tab === "feedback" ? (
        <Card><p className="text-sm text-slate-700">{state.deanFeedback || "Good work on instruction and advising. Keep documenting your research progress for R.2."}</p></Card>
      ) : (
        <FormTableShell head={<>
          <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
          <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
          <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">Actual</th>
          <th className="px-3 py-3 text-xs font-semibold text-slate-500">% (g)</th>
          <th className="px-2 py-3 text-center text-xs font-semibold text-slate-500">Q1</th>
          <th className="px-2 py-3 text-center text-xs font-semibold text-slate-500">E2</th>
          <th className="px-2 py-3 text-center text-xs font-semibold text-slate-500">T3</th>
          <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">A4</th>
          <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Ave. score</th>
        </>} foot={<tr><td colSpan={8} className="px-4 py-3 text-xs text-slate-500">Q Quality · E Efficiency · T Timeliness · A4 = average of Q, E, T · Ave. score = % × A4 <span className="float-right font-semibold text-slate-700">Total</span></td><td className="px-4 py-3 text-right text-base font-bold">{total.toFixed(2)}</td></tr>}>
          {toLines(rows).map((l, i) =>
            l.kind === "band" ? <BandRow key={i} label={l.label} weight={l.weight} cols={9} weightCol={3} />
            : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={9} />
            : (
              <tr key={l.row.id}>
                <MfoCell code={l.row.code} mfo={l.row.mfo} />
                <td className="px-3 py-2.5 text-right">{l.row.target}</td>
                <td className="px-3 py-2.5 text-right">{l.row.result ?? "—"}</td>
                <td className="px-3 py-2.5">{l.row.weight}%</td>
                <td className="px-2 py-2.5 text-center">{l.row.dean.q}</td>
                <td className="px-2 py-2.5 text-center">{l.row.dean.e}</td>
                <td className="px-2 py-2.5 text-center">{l.row.dean.t}</td>
                <td className="px-3 py-2.5 text-center font-semibold">{fmt2(average(l.row.dean))}</td>
                <td className="px-4 py-2.5 text-right">{fmt3(score(l.row.weight, l.row.dean))}</td>
              </tr>
            ))}
        </FormTableShell>
      )}

      <Modal open={appeal} title="Appeal this rating" subtitle="Your appeal goes to the PMT through the OHRM. The PMT decides within one month." onClose={() => setAppeal(false)}
        footer={<><Button variant="secondary" onClick={() => setAppeal(false)}>Cancel</Button>
          <Button onClick={() => {
            if (!reason.trim()) { setErr("Explain which rating you want reviewed and why."); return; }
            update((d) => {
              d.appeals.unshift({ id: "20240001", name: "Juan Dela Cruz", initials: "JD", office: "Office A", type: "Rating appeal", detail: `Rating ${total.toFixed(2)} · ${adjectival(total)}`, note: reason, filed: "Today", stage: "OHRM" });
              pushNotice(d, "OHRM", "Juan Dela Cruz filed a rating appeal", "Office A · check it within 10 days", "gavel");
            });
            setAppeal(false); setToast("Appeal sent to the OHRM");
          }}>Send appeal</Button></>}>
        <Alert kind="info">Appeals are filed within 10 days of receiving the final IPCR.</Alert>
        <div className="mt-4"><Field label="Reason" required error={err}><textarea rows={4} className={`${inputCls} py-2`} value={reason} onChange={(e) => setReason(e.target.value)} /></Field></div>
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
