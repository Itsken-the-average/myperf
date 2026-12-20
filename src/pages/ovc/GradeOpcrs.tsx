// OVCAA: pick an office, then grade its OPCR (Q, E, T per task).
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, Star } from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import { setOpcrGrade, submitOpcrGrades, setRatedActual } from "../../store/actions";
import { opcrFormOf, opcrTasksOf, userById } from "../../store/selectors";
import type { FileRef } from "../../data/types";
import { fmtDate, fmtDateTime } from "../../lib/format";
import { adjectival, avgOf, f2, isGraded, scoreOf, totalOf } from "../../lib/rating";
import { opcrGrid, opcrFile } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { EvidenceButton } from "../../components/EvidenceButton";
import { Button, Card, Empty, FileChip, PageHeader, Pill, ScoreSelect, Select, TableWrap, td, th } from "../../components/ui";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";
import { FilePreview } from "../../components/FilePreview";

export default function GradeOpcrs() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"form" | "excel">("form");
  const [preview, setPreview] = useState<FileRef | null>(null);
  const offices = state.offices.filter((o) => o.checker === me.role).map((o) => ({ o, f: opcrFormOf(state, o.code) })).filter((x) => x.f.status !== "open");
  const code = params.get("office") ?? offices.find((x) => x.f.status === "submitted")?.o.code ?? offices[0]?.o.code;
  const sel = offices.find((x) => x.o.code === code);

  if (offices.length === 0) {
    return (<><PageHeader title="Grade OPCRs" /><Empty icon={<Star className="h-8 w-8" />} title="No OPCRs to grade yet" text="Office OPCRs appear here once they are submitted." /></>);
  }
  const tasks = sel ? opcrTasksOf(state, sel.o.code) : [];
  const head = sel ? userById(state, sel.o.headId) : undefined;
  const locked = sel?.f.status === "graded";
  const graded = tasks.filter((t) => isGraded(t.grade)).length;
  const total = totalOf(tasks);

  return (
    <>
      <PageHeader title="Grade OPCRs" />
      <Card className="no-print mb-5">
        <Select label="Office" value={code ?? ""} onChange={(v) => setParams({ office: v })}
          options={offices.map((x) => ({ value: x.o.code, label: `${x.o.name} (${x.o.code}) · ${x.o.kind === "college" ? "Dean" : "Head"}: ${userById(state, x.o.headId)?.name} · ${x.f.status === "graded" ? "Graded" : "To grade"}` }))} />
      </Card>
      {sel && (
        <>
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{sel.o.code} · Office OPCR</h2>
              <p className="text-xs text-slate-500">{sel.o.kind === "college" ? "Dean" : "Head"}: {head?.name} · Submitted {fmtDateTime(sel.f.submittedAt)} · {graded} of {tasks.length} tasks graded</p>
            </div>
            <div className="flex gap-2"><ViewSwitch view={view} onChange={setView} /><PrintMenu form="OPCR" onExcel={() => downloadXlsx(opcrFile(state, sel.o.code), opcrGrid(state, sel.o.code, true))} /></div>
          </div>
          {view === "excel" ? <SheetView grid={opcrGrid(state, sel.o.code, true)} /> : (
            <TableWrap className="print-area mb-4 max-h-[520px] overflow-auto">
              <table className="w-full min-w-[920px]">
                <thead className="sticky top-0 z-10"><tr>
                  <th className={`${th} w-[28%]`}>Task</th><th className={th}>Target</th><th className={th}>Actual</th><th className={th}>Weight</th><th className={th}>Q</th><th className={th}>E</th><th className={th}>T</th><th className={th}>A</th><th className={th}>Score</th><th className={th}>Evidence</th>
                </tr></thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id}>
                      <td className={td}><div className="font-semibold">{t.task}</div><div className="text-xs text-slate-500">{t.section}</div></td>
                      <td className={`${td} font-bold`}>{t.target}</td>
                      <td className={`${td} w-32`}>
                          <input aria-label={`Actual for ${t.task}`} value={t.ratedActual ?? ""} disabled={locked} placeholder={`e.g. ${t.target}`}
                            onChange={(e) => update((d) => setRatedActual(d, "opcr", t.id, e.target.value))}
                            className="h-9 w-full rounded-md border border-slate-300 px-1.5 text-[13px] font-semibold outline-none placeholder:text-xs placeholder:font-normal placeholder:text-slate-400 focus:border-brand-500 disabled:bg-slate-50" />
                          {t.actual && <div className="mt-1 truncate text-[11px] text-slate-500" title={`Reported by the ratee: ${t.actual}`}>Ratee: {t.actual}</div>}
                        </td>
                      <td className={td}>{t.weight}%</td>
                      {(["q", "e", "t"] as const).map((k) => (
                        <td key={k} className={td}><ScoreSelect label={`${k.toUpperCase()} for ${t.task}`} value={t.grade[k]} disabled={locked} onChange={(v) => update((d) => setOpcrGrade(d, t.id, { [k]: v }))} /></td>
                      ))}
                      <td className={td}>{f2(avgOf(t.grade))}</td>
                      <td className={`${td} font-bold`}>{f2(scoreOf(t.grade, t.weight))}</td>
                      <td className={td}>
                        {t.evidence.length ? (
                          <EvidenceButton files={t.evidence} onOpen={setPreview} />
                        ) : <span className="text-xs text-slate-500">No evidence</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr className="bg-slate-50 font-bold"><td className={td}>Total so far</td><td className={td} colSpan={2} /><td className={td}>100%</td><td className={td} colSpan={4} /><td className={td}>{f2(total)}</td><td className={td}>{graded === tasks.length ? adjectival(total) : ""}</td></tr></tfoot>
              </table>
            </TableWrap>
          )}
          <div className="no-print flex items-center justify-end gap-2">
            {locked ? <Pill tone="green">Graded · {fmtDate(sel.f.gradedAt)}{sel.f.decision ? ` · Office ${sel.f.decision}` : ""}</Pill> : <>
              <Button onClick={() => toast("Draft saved.")}>Save draft</Button>
              <Button variant="primary" disabled={graded !== tasks.length} onClick={() => { update((d) => submitOpcrGrades(d, sel.o.code, me.id)); toast(`Grades sent to ${head?.name}.`); }}>Submit grades</Button>
            </>}
          </div>
        </>
      )}
      <FilePreview file={preview} onClose={() => setPreview(null)} />
    </>
  );
}
