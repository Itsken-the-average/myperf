// Dean / Head grades each submitted IPCR: Q, E, T from 1 to 5. A and the score are worked out.
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Star } from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import { setIpcrGrade, submitIpcrGrades, setRatedActual } from "../../store/actions";
import { ipcrFormOf, ipcrTasksOf, peopleOf } from "../../store/selectors";
import type { FileRef } from "../../data/types";
import { fmtDate, fmtDateTime, timingLabel } from "../../lib/format";
import { adjectival, avgOf, f2, isGraded, scoreOf, totalOf } from "../../lib/rating";
import { ipcrGrid, ipcrFile } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { EvidenceButton } from "../../components/EvidenceButton";
import { Button, Card, Empty, FileChip, PageHeader, Pill, ScoreSelect, SearchBox, TableWrap, td, th, Cols } from "../../components/ui";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";
import { FilePreview } from "../../components/FilePreview";

export default function GradeIpcrs() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [view, setView] = useState<"form" | "excel">("form");
  const [preview, setPreview] = useState<{ file: FileRef; deadline: string } | null>(null);

  const list = useMemo(() => peopleOf(state, me.office!).map((p) => ({ p, form: ipcrFormOf(state, p.id) }))
    .filter((r) => r.form.status !== "open"), [state, me.office]);
  const shown = list.filter((r) => r.p.name.toLowerCase().includes(q.toLowerCase()));
  const who = params.get("who") ?? list.find((r) => r.form.status === "submitted")?.p.id ?? list[0]?.p.id;
  const sel = list.find((r) => r.p.id === who);
  const tasks = sel ? ipcrTasksOf(state, sel.p.id) : [];
  const locked = sel?.form.status === "graded";
  const [comment, setComment] = useState<Record<string, string>>({});
  const note = sel ? comment[sel.p.id] ?? sel.form.comment ?? "" : "";
  const gradedCount = tasks.filter((t) => isGraded(t.grade)).length;
  const total = totalOf(tasks);

  if (list.length === 0) {
    return (<><PageHeader title="Grade IPCRs" /><Empty icon={<Star className="h-8 w-8" />} title="No IPCRs to grade yet" text="IPCRs appear here once your employees submit them." /></>);
  }

  return (
    <>
      <PageHeader title="Grade IPCRs" sub={state.offices.find((o) => o.code === me.office)?.name} />
      <div className="grid gap-5 xl:grid-cols-[220px_1fr]">
        <Card pad={false} className="h-fit p-3">
          <SearchBox value={q} onChange={setQ} placeholder="Find an employee" className="mb-2" />
          <ul className="flex flex-col gap-1">
            {shown.map((r) => (
              <li key={r.p.id}>
                <button type="button" onClick={() => setParams({ who: r.p.id })}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left ${r.p.id === who ? "bg-brand-50" : "hover:bg-slate-50"}`}>
                  <span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{r.p.name}</span><span className="block text-xs text-slate-500">{r.p.position} · {r.p.dept ?? r.p.office}</span></span>
                  {r.form.status === "graded" ? <Pill tone="green">Graded</Pill> : <Pill tone="blue">To grade</Pill>}
                </button>
              </li>
            ))}
          </ul>
        </Card>
        {sel && (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{sel.p.name} · IPCR</h2>
                <p className="text-xs text-slate-500">{sel.p.position}, {sel.p.dept ?? sel.p.office} · Submitted {fmtDateTime(sel.form.submittedAt)} · {gradedCount} of {tasks.length} tasks graded</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ViewSwitch view={view} onChange={setView} />
                <PrintMenu form="IPCR" onExcel={() => downloadXlsx(ipcrFile(state, sel.p.id), ipcrGrid(state, sel.p.id, true))} />
              </div>
            </div>
            {view === "excel" ? <SheetView grid={ipcrGrid(state, sel.p.id, true)} /> : (
              <TableWrap className="print-area max-h-[520px] overflow-auto">
                <table className="w-full min-w-[700px] table-fixed">
                  <Cols w={[21, 7, 13, 13, 10, 10, 10, 7, 9]} />
                  <thead className="sticky top-0 z-10"><tr>
                    <th className={th}>Task</th><th className={th}>Target</th><th className={th}>Actual</th><th className={th}>Evidence</th>
                    <th className={th}>Q</th><th className={th}>E</th><th className={th}>T</th><th className={th}>A</th><th className={th}>Score</th>
                  </tr></thead>
                  <tbody>
                    {tasks.map((t) => (
                      <tr key={t.id}>
                        <td className={td}><div className="font-semibold">{t.task}</div><div className="text-xs text-slate-500">{t.section} · {t.weight}%</div></td>
                        <td className={`${td} font-bold`}>{t.target}</td>
                        <td className={td}>
                          <input aria-label={`Actual for ${t.task}`} value={t.ratedActual ?? ""} disabled={locked} placeholder={`e.g. ${t.target}`}
                            onChange={(e) => update((d) => setRatedActual(d, "ipcr", t.id, e.target.value))}
                            className="h-9 w-full rounded-md border border-slate-300 px-1.5 text-[13px] font-semibold outline-none placeholder:text-xs placeholder:font-normal placeholder:text-slate-400 focus:border-brand-500 disabled:bg-slate-50" />
                          {t.actual && <div className="mt-1 truncate text-[11px] text-slate-500" title={`Reported by the ratee: ${t.actual}`}>Ratee: {t.actual}</div>}
                        </td>
                        <td className={td}>
                          {t.evidence.length ? (
                            <div className="flex flex-col items-start gap-1">
                              <EvidenceButton files={t.evidence} onOpen={(f) => setPreview({ file: f, deadline: t.deadline })} />
                              <Pill tone={timingLabel(t.evidence[0].uploadedAt, t.deadline).includes("late") ? "red" : "gray"}>{timingLabel(t.evidence[0].uploadedAt, t.deadline)}</Pill>
                            </div>
                          ) : t.done ? <Pill tone="green">Done, no file</Pill> : <span className="text-xs text-slate-500">No evidence</span>}
                        </td>
                        {(["q", "e", "t"] as const).map((k) => (
                          <td key={k} className={td}><ScoreSelect label={`${k.toUpperCase()} for ${t.task}`} value={t.grade[k]} disabled={locked} onChange={(v) => update((d) => setIpcrGrade(d, t.id, { [k]: v }))} /></td>
                        ))}
                        <td className={td}>{f2(avgOf(t.grade))}</td>
                        <td className={`${td} font-bold`}>{f2(scoreOf(t.grade, t.weight))}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr className="bg-slate-50 font-bold"><td className={td}>Total so far</td><td className={td} colSpan={7} /><td className={td}>{f2(total)}</td></tr></tfoot>
                </table>
              </TableWrap>
            )}
            <div className="no-print grid gap-4 md:grid-cols-[220px_1fr]">
              <Card>
                <div className="text-xs font-semibold text-slate-500">Adjectival rating</div>
                <div className="mt-1 text-lg font-bold">{gradedCount === tasks.length ? adjectival(total) : "—"}</div>
                <div className="text-xs text-slate-500">{gradedCount === tasks.length ? f2(total) : `${tasks.length - gradedCount} task(s) left`}</div>
              </Card>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-bold">Comments and recommendations</span>
                <textarea rows={3} disabled={locked} value={note} onChange={(e) => setComment((c) => ({ ...c, [sel.p.id]: e.target.value }))} placeholder={`Write comments for ${sel.p.name.split(" ")[0]}`}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 disabled:bg-slate-50" />
              </label>
            </div>
            <div className="no-print flex items-center justify-end gap-2">
              {locked ? <Pill tone="green">Graded · {fmtDate(sel.form.gradedAt)}{sel.form.decision ? ` · ${sel.form.decision === "agreed" ? "Employee agreed" : "Employee appealed"}` : ""}</Pill> : <>
                <Button onClick={() => { update((d) => { const f = d.ipcrForms.find((x) => x.ownerId === sel.p.id); if (f) f.comment = note; }); toast("Draft saved."); }}>Save draft</Button>
                <Button variant="primary" disabled={gradedCount !== tasks.length} onClick={() => { update((d) => submitIpcrGrades(d, sel.p.id, me.id, note)); toast(`Grades sent to ${sel.p.name}.`); }}>Submit grades</Button>
              </>}
            </div>
          </div>
        )}
      </div>
      <FilePreview file={preview?.file ?? null} deadline={preview?.deadline} onClose={() => setPreview(null)} />
    </>
  );
}
