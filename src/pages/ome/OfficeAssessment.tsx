// Office Assessment: the OME rates each office's accomplishments against its OPCR.
// The office rating becomes the cap for that office's IPCR ratings.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { officeAOpcr } from "../../data";
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, LoadingState, Note, PageHeader, Pager, SearchBox, TableCard, Tabs, Toast, Toolbar, td, th } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { adjectival, average, finalRating, fmt2, isComplete } from "../../lib/rating";
import { useLoading } from "../../lib/useLoading";
import type { Rating } from "../../types";

type Tab = "To assess" | "For comments" | "Final" | "Not in yet";

export default function OfficeAssessment() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [tab, setTab] = useState<Tab>("To assess");
  const [q, setQ] = useState("");
  const count = (t: Tab) => state.assessments.filter((a) => a.status === t).length;
  const list = state.assessments.filter((a) => a.status === tab && a.office.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Office Assessment" subtitle="Rate each office's accomplishments against its OPCR. The office rating is the cap for its IPCR ratings." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={(["To assess", "For comments", "Final", "Not in yet"] as Tab[]).map((t) => ({ key: t, label: t, count: count(t) }))} />} right={<SearchBox value={q} onChange={setQ} placeholder="Search office" />} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Office</th><th className={th}>Accomplishments in</th><th className={th}>Rows</th><th className={th}>Office rating</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title="Nothing here" message={tab === "Not in yet" ? "Every office sent its accomplishments." : "No offices in this list."} /></td></tr>
            : list.map((a) => (
              <tr key={a.office}>
                <td className={td}><span className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span><span className="font-semibold">{a.office}</span></span></td>
                <td className={td}>{a.inOn}</td>
                <td className={td}>{a.rows ? `${a.rows} rows` : "—"}</td>
                <td className={td}>{a.rating ? <span className="flex items-center gap-2 font-semibold">{a.rating.toFixed(2)}<Badge tone="green">{adjectival(a.rating)}</Badge></span> : "—"}</td>
                <td className={`${td} text-right`}>{a.status === "To assess" && <Button size="sm" variant="secondary" onClick={() => navigate(`/office-assessment/${encodeURIComponent(a.office)}`)}>Assess</Button>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Offices that have not sent accomplishments show under "Not in yet" until their Dean sends them.</Note>
    </>
  );
}

const opts = ["", "1", "2", "3", "4", "5"];
const empty: Rating = { q: null, e: null, t: null };

export function AssessOffice() {
  const { office = "" } = useParams();
  const { state, update } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const a = state.assessments.find((x) => x.office === office);
  const rows = officeAOpcr;
  const [ratings, setRatings] = useState<Record<string, Rating>>(() => Object.fromEntries(rows.map((r) => [r.id, empty])));
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");
  if (loading) return <LoadingState />;
  if (!a || a.status !== "To assess") return <Card><ErrorState title="Nothing to assess" message="This office is not waiting for an assessment." action={<Button onClick={() => navigate("/office-assessment")}>Back to Office Assessment</Button>} /></Card>;
  const done = rows.filter((r) => isComplete(ratings[r.id])).length;
  const total = finalRating(rows, (i) => ratings[rows[i].id]);
  return (
    <>
      <PageHeader back={{ to: "/office-assessment", label: "Office Assessment" }} title={`Assess ${office}`} subtitle="Accomplishments vs. success indicators · July to December 2026"
        actions={<Button onClick={() => { if (done < rows.length) return setError(`Rate every row first (${done} of ${rows.length}).`); setError(""); setConfirm(true); }}>Send office rating</Button>} />
      <div className="space-y-4">
        {error && <Alert kind="error">{error}</Alert>}
        <Card><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{done} of {rows.length} rows rated</span><span className="text-sm">Office rating: <b>{done ? total.toFixed(2) : "—"}</b> {done > 0 && <Badge tone="green">{adjectival(total)}</Badge>}</span></div></Card>
        <FormTableShell head={<>
          <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
          <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
          <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">Actual</th>
          <th className="px-3 py-3 text-xs font-semibold text-slate-500">% (g)</th>
          <th className="px-1 py-3 text-center text-xs font-semibold text-slate-500">Q</th>
          <th className="px-1 py-3 text-center text-xs font-semibold text-slate-500">E</th>
          <th className="px-1 py-3 text-center text-xs font-semibold text-slate-500">T</th>
          <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">A</th>
        </>}>
          {toLines(rows).map((l, i) => {
            if (l.kind === "band") return <BandRow key={i} label={l.label} weight={l.weight} cols={8} weightCol={3} />;
            if (l.kind === "group") return <GroupRow key={i} label={l.label} cols={8} />;
            const r = l.row; const rt = ratings[r.id];
            return (
              <tr key={r.id}>
                <MfoCell code={r.code} mfo={r.mfo} sub={r.measure} />
                <td className="px-3 py-2 text-right">{r.target}</td>
                <td className="px-3 py-2 text-right">{r.target}</td>
                <td className="px-3 py-2">{r.weight}%</td>
                {(["q", "e", "t"] as const).map((k) => (
                  <td key={k} className="px-1 py-2 text-center">
                    <select aria-label={`${k} for ${r.code}`} value={rt[k] ?? ""} onChange={(e) => setRatings({ ...ratings, [r.id]: { ...rt, [k]: e.target.value ? +e.target.value : null } })} className="min-h-10 w-14 rounded-lg border border-slate-200 bg-white px-1">
                      {opts.map((o) => <option key={o} value={o}>{o || "–"}</option>)}
                    </select>
                  </td>
                ))}
                <td className="px-3 py-2 text-center font-semibold">{fmt2(average(rt))}</td>
              </tr>
            );
          })}
        </FormTableShell>
        <Note>The office has 3 days to comment on the rating. After that it is final for the Chancellor.</Note>
      </div>
      <ConfirmDialog open={confirm} title="Send the office rating?" confirmLabel="Yes, send" cancelLabel="Not yet" message={`${office} gets an office rating of ${total.toFixed(2)} (${adjectival(total)}).`}
        onCancel={() => setConfirm(false)} onConfirm={() => {
          update((d) => {
            const x = d.assessments.find((y) => y.office === office)!; x.status = "For comments"; x.rating = Math.round(total * 100) / 100;
            const o = d.officeRatings.find((y) => y.office === office); if (o) o.officeRating = x.rating;
            pushNotice(d, "Chancellor", `The OME sent ${office}'s office rating`, `${total.toFixed(2)} · ${adjectival(total)}`, "gauge");
          });
          setConfirm(false); setToast("Office rating sent"); setTimeout(() => navigate("/office-assessment"), 900);
        }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
