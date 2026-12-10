// Rate IPCRs: the Dean rates each submitted IPCR (Q, E, T) and sends it to the OHRM.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Paperclip } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { juanIpcr, officeAStaff } from "../../data";
import { Alert, Avatar, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, LoadingState, Note, PageHeader, Pager, SearchBox, Select, TableCard, Tabs, Toast, Toolbar, inputCls, td, th } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { average, fmt2, fmt3, finalRating, isComplete, score } from "../../lib/rating";
import { useLoading } from "../../lib/useLoading";
import type { Rating } from "../../types";

type Tab = "To rate" | "Sent to the OHRM" | "Not submitted";

export default function Rate() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("To rate");
  const [rank, setRank] = useState("All ranks");
  const [q, setQ] = useState("");
  const juanSelf = finalRating(state.ipcrRows, (i) => state.ipcrRows[i].self);
  const s = state.ipcrStatus;
  const rows = [
    ...(s === "Submitted" ? [{ id: "20240001", submitted: "Jan 4", self: juanSelf, tab: "To rate" as Tab }]
      : ["Sent to the OHRM", "Validated", "Released"].includes(s) ? [{ id: "20240001", submitted: "Jan 4", self: juanSelf, tab: "Sent to the OHRM" as Tab }]
      : [{ id: "20240001", submitted: "", self: 0, tab: "Not submitted" as Tab }]),
    ...state.rateQueue.map((r) => ({ id: r.id, submitted: r.submitted, self: r.self, tab: (r.sent ? "Sent to the OHRM" : "To rate") as Tab })),
    { id: "20240011", submitted: "", self: 0, tab: "Not submitted" as Tab },
  ];
  const people = rows.map((r) => ({ ...r, p: officeAStaff.find((x) => x.id === r.id)! }));
  const count = (t: Tab) => people.filter((r) => r.tab === t).length;
  const list = people.filter((r) => r.tab === tab && (rank === "All ranks" || r.p.position.includes(rank)) && `${r.p.name} ${r.id}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Rate IPCRs" subtitle="Rate each submitted IPCR (Q, E, T), then send it to the OHRM." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={(["To rate", "Sent to the OHRM", "Not submitted"] as Tab[]).map((t) => ({ key: t, label: t, count: count(t) }))} />}
        right={<><Select label="Rank" value={rank} onChange={setRank} options={["All ranks", "Instructor", "Professor", "Administrative"]} /><SearchBox value={q} onChange={setQ} /></>} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Employee</th><th className={th}>Position</th><th className={th}>Submitted</th><th className={th}>Self-rating</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title="Nothing here" message={tab === "To rate" ? "All submitted IPCRs are rated." : "No IPCRs in this list."} /></td></tr>
            : list.map((r) => (
              <tr key={r.id}>
                <td className={td}><span className="flex items-center gap-3"><Avatar initials={r.p.initials} /><span><span className="block font-semibold text-slate-900">{r.p.name}</span><span className="text-xs text-slate-500">{r.id}</span></span></span></td>
                <td className={td}>{r.p.position}</td>
                <td className={td}>{r.submitted || "Not yet"}</td>
                <td className={`${td} font-semibold`}>{r.self ? r.self.toFixed(2) : "—"}</td>
                <td className={`${td} text-right`}>{r.tab !== "Not submitted" && <Button size="sm" variant="secondary" onClick={() => navigate(`/rate/${r.id}`)}>{r.tab === "To rate" ? "Rate" : "View"}</Button>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Due to the OHRM on January 10, 2027.</Note>
    </>
  );
}

const opts = ["", "1", "2", "3", "4", "5"];
const empty: Rating = { q: null, e: null, t: null };

export function RateDetail() {
  const { id = "" } = useParams();
  const { state, update } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const person = officeAStaff.find((p) => p.id === id);
  const isJuan = id === "20240001";
  const queue = state.rateQueue.find((r) => r.id === id);
  const sent = isJuan ? ["Sent to the OHRM", "Validated", "Released"].includes(state.ipcrStatus) : !!queue?.sent;
  const baseRows = isJuan ? state.ipcrRows : juanIpcr.map((r) => ({ ...r, result: r.target, files: 1, self: { q: 4, e: 4, t: 4 } }));
  const saved = isJuan ? Object.fromEntries(state.ipcrRows.map((r) => [r.id, r.dean])) : state.otherRatings[id] ?? {};
  const [ratings, setRatings] = useState<Record<string, Rating>>(() => Object.fromEntries(baseRows.map((r) => [r.id, saved[r.id] ?? empty])));
  const [tab, setTab] = useState<"ratings" | "feedback">("ratings");
  const [feedback, setFeedback] = useState(isJuan ? state.deanFeedback : "");
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  if (loading) return <LoadingState />;
  const valid = isJuan ? ["Submitted", "Sent to the OHRM", "Validated", "Released"].includes(state.ipcrStatus) : !!queue;
  if (!person || !valid) return <Card><ErrorState title="IPCR not available" message="This IPCR was not submitted yet or does not exist." action={<Button onClick={() => navigate("/rate")}>Back to Rate IPCRs</Button>} /></Card>;

  const ratedCount = baseRows.filter((r) => isComplete(ratings[r.id])).length;
  const total = finalRating(baseRows, (i) => ratings[baseRows[i].id]);
  const set = (rowId: string, k: keyof Rating, v: string) => setRatings({ ...ratings, [rowId]: { ...ratings[rowId], [k]: v ? Number(v) : null } });

  function persist(send: boolean) {
    update((d) => {
      if (isJuan) {
        d.ipcrRows.forEach((r) => (r.dean = ratings[r.id]));
        d.deanFeedback = feedback;
        if (send) {
          d.ipcrStatus = "Sent to the OHRM";
          pushNotice(d, "Faculty", "Your Dean finished rating your IPCR", "You can see it once the OHRM releases it", "check");
          pushNotice(d, "OHRM", "Office A sent Juan Dela Cruz's rated IPCR", `Final average rating ${total.toFixed(2)}`, "inbox");
        }
      } else {
        d.otherRatings[id] = ratings;
        if (send) { const x = d.rateQueue.find((r) => r.id === id); if (x) x.sent = true; }
      }
    });
  }

  return (
    <>
      <PageHeader back={{ to: "/rate", label: "Rate IPCRs" }} title="Rate IPCR" subtitle={`${person.name} · ${person.position} · Office A`}
        actions={!sent && <>
          <Button variant="secondary" onClick={() => { persist(false); setToast("Draft saved"); }}>Save draft</Button>
          <Button onClick={() => { if (ratedCount < baseRows.length) { setError(`Rate every row first (${ratedCount} of ${baseRows.length} rated).`); return; } setError(""); setConfirm(true); }}>Send to OHRM</Button>
        </>} />
      <div className="space-y-4">
        {sent && <Alert kind="success">This IPCR was rated and sent to the OHRM.</Alert>}
        {error && <Alert kind="error">{error}</Alert>}
        <Card>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-bold text-slate-900">MSUN-OFA-IPCR-T-{id.slice(-3)}-2026-REV00</p><p className="text-xs text-slate-500">July to December 2026 · submitted {isJuan ? state.ipcrSubmittedOn ?? "January 4, 2027" : `${queue?.submitted}, 2027`}</p></div>
            <div className="flex items-center gap-3 text-sm font-semibold"><span>{ratedCount} of {baseRows.length} rows rated</span><span className="h-2 w-32 overflow-hidden rounded-full bg-slate-100"><span className="block h-full bg-brand-600" style={{ width: `${(ratedCount / baseRows.length) * 100}%` }} /></span></div>
          </div>
        </Card>
        <Tabs value={tab} onChange={setTab} tabs={[{ key: "ratings", label: "Ratings" }, { key: "feedback", label: "Feedback" }]} />
        {tab === "feedback" ? (
          <Card><Field label="Comments and recommendations for development"><textarea rows={5} disabled={sent} className={`${inputCls} py-2`} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Strengths, areas for improvement, and recommendations" /></Field></Card>
        ) : (
          <FormTableShell head={<>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
            <th className="px-2 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
            <th className="px-2 py-3 text-right text-xs font-semibold text-slate-500">Result</th>
            <th className="px-2 py-3 text-xs font-semibold text-slate-500">Weight</th>
            <th className="px-2 py-3 text-xs font-semibold text-slate-500">Evidence</th>
            <th className="px-2 py-3 text-xs font-semibold text-slate-500">Self-rating</th>
            <th className="px-1 py-3 text-center text-xs font-semibold text-slate-500">Q1</th>
            <th className="px-1 py-3 text-center text-xs font-semibold text-slate-500">E2</th>
            <th className="px-1 py-3 text-center text-xs font-semibold text-slate-500">T3</th>
            <th className="px-2 py-3 text-center text-xs font-semibold text-slate-500">A4</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Ave. score</th>
          </>} foot={<tr><td colSpan={10} className="px-4 py-3 text-xs text-slate-500">Q1 Quality · E2 Efficiency · T3 Timeliness · A4 = average · Ave. score = weight × A4 <span className="float-right font-semibold text-slate-700">Final average rating</span></td><td className="px-4 py-3 text-right font-bold">{ratedCount ? total.toFixed(2) : "—"}</td></tr>}>
            {toLines(baseRows).map((l, i) => {
              if (l.kind === "band") return <BandRow key={i} label={l.label} weight={l.weight} cols={11} weightCol={3} />;
              if (l.kind === "group") return <GroupRow key={i} label={l.label} cols={11} />;
              const r = l.row; const rt = ratings[r.id];
              return (
                <tr key={r.id}>
                  <MfoCell code={r.code} mfo={r.mfo} />
                  <td className="px-2 py-2 text-right">{r.target}</td>
                  <td className="px-2 py-2 text-right">{r.result}</td>
                  <td className="px-2 py-2">{r.weight}%</td>
                  <td className="px-2 py-2 text-slate-600"><span className="inline-flex items-center gap-1"><Paperclip className="h-3.5 w-3.5" />{r.files}</span></td>
                  <td className="px-2 py-2 text-slate-600">{r.self.q} · {r.self.e} · {r.self.t}</td>
                  {(["q", "e", "t"] as const).map((k) => (
                    <td key={k} className="px-1 py-2 text-center">
                      <select aria-label={`${k.toUpperCase()} for ${r.code}`} disabled={sent} value={rt[k] ?? ""} onChange={(e) => set(r.id, k, e.target.value)} className="min-h-10 w-14 rounded-lg border border-slate-200 bg-white px-1">
                        {opts.map((o) => <option key={o} value={o}>{o || "–"}</option>)}
                      </select>
                    </td>
                  ))}
                  <td className="px-2 py-2 text-center font-semibold">{fmt2(average(rt))}</td>
                  <td className="px-4 py-2 text-right">{isComplete(rt) ? fmt3(score(r.weight, rt)) : "—"}</td>
                </tr>
              );
            })}
          </FormTableShell>
        )}
        <Note>Self-rating is what the employee gave themself. Your rating goes on the IPCR.</Note>
      </div>
      <ConfirmDialog open={confirm} title="Send to the OHRM?" confirmLabel="Yes, send" cancelLabel="Not yet"
        message={`Final average rating: ${total.toFixed(2)}. You cannot change the ratings after sending.`}
        onCancel={() => setConfirm(false)}
        onConfirm={() => { persist(true); setConfirm(false); setToast("Sent to the OHRM"); setTimeout(() => navigate("/rate"), 900); }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
