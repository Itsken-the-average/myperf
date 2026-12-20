// Create APCR: the OME Director makes the APCR for the whole campus. The + and trash bin are only here.
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "../../store/Store";
import { addApcrRow, approveApcr, submitApcr } from "../../store/actions";
import { SECTIONS, type ApcrTask } from "../../data/types";
import { apcrGrid, APCR_FILE } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { fmtDate } from "../../lib/format";
import { uid } from "../../lib/format";
import { Button, Card, Cols, PageHeader, Pill, TableWrap, th, td } from "../../components/ui";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";

const input = "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] outline-none focus:border-brand-500 disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:text-slate-900";

export default function Apcr() {
  const { state, update, toast } = useStore();
  const [view, setView] = useState<"form" | "excel">("form");
  const a = state.apcr;
  const locked = a.status !== "draft";
  const set = (id: string, k: keyof ApcrTask, v: string) => update((d) => { const t = d.apcr.tasks.find((x) => x.id === id); if (t) (t as any)[k] = v; });
  const incomplete = a.tasks.some((t) => !t.mfo.trim() || !t.measure.trim() || !t.target.trim());

  const status = a.status === "approved" ? <Pill tone="green">Approved · {fmtDate(a.approvedAt)}</Pill>
    : a.status === "submitted" ? <Pill tone="blue">Waiting for approval</Pill> : <Pill tone="amber">Draft</Pill>;

  return (
    <>
      <PageHeader title="Create APCR" sub="APCR for the whole campus · 1st Half 2027 (January to June)"
        right={<>{status}<ViewSwitch view={view} onChange={setView} /><PrintMenu form="APCR" onExcel={() => downloadXlsx(APCR_FILE, apcrGrid(state))} />
          {a.status === "draft" && <Button variant="primary" disabled={incomplete} onClick={() => { update(submitApcr); toast("APCR submitted for approval."); }}>Submit for approval</Button>}
          {a.status === "submitted" && <Button variant="primary" onClick={() => { update(approveApcr); toast("APCR marked as approved. You can now assign it."); }}>Mark as approved</Button>}
          {a.status === "approved" && !state.locks.apcr && <Button onClick={() => update((d) => { d.apcr.status = "draft"; })}>Revise</Button>}
        </>} />
      {view === "excel" ? <SheetView grid={apcrGrid(state)} /> : (
        <div className="flex flex-col gap-6">
          {SECTIONS.map((sec) => {
            const rows = a.tasks.filter((t) => t.section === sec.key);
            return (
              <div key={sec.key}>
                <h2 className="mb-2 text-[15px] font-bold">{sec.label} · {sec.weight}%</h2>
                <TableWrap>
                  <table className="w-full min-w-[760px] table-fixed">
                    <Cols w={locked ? [36, 26, 26, 12] : [34, 24, 24, 12, 6]} />
                    <thead><tr><th className={th}>Task (MFO)</th><th className={th}>PAP</th><th className={th}>Measure</th><th className={th}>Target</th>{!locked && <th className={th} />}</tr></thead>
                    <tbody>
                      {rows.map((t) => (
                        <tr key={t.id}>
                          <td className={td}><input aria-label="Task" disabled={locked} value={t.mfo} placeholder="e.g. G.10 Submission of SALN" onChange={(e) => set(t.id, "mfo", e.target.value)} className={input} /></td>
                          <td className={td}><input aria-label="PAP" disabled={locked} value={t.pap} placeholder="Program, activity or project" onChange={(e) => set(t.id, "pap", e.target.value)} className={input} /></td>
                          <td className={td}><input aria-label="Measure" disabled={locked} value={t.measure} placeholder="What is measured" onChange={(e) => set(t.id, "measure", e.target.value)} className={input} /></td>
                          <td className={td}><input aria-label="Target" disabled={locked} value={t.target} placeholder="e.g. 100%" onChange={(e) => set(t.id, "target", e.target.value)} className={input} /></td>
                          {!locked && <td className={td}><button type="button" aria-label="Delete row" onClick={() => update((d) => { d.apcr.tasks = d.apcr.tasks.filter((x) => x.id !== t.id); })} className="rounded-md border border-slate-300 p-2 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></td>}
                        </tr>
                      ))}
                      {rows.length === 0 && <tr><td colSpan={5} className={`${td} text-slate-500`}>No tasks yet.</td></tr>}
                    </tbody>
                  </table>
                </TableWrap>
                {!locked && <Button size="sm" className="mt-2" onClick={() => update((d) => addApcrRow(d, sec.key))}><Plus className="h-4 w-4" /> Add a task</Button>}
              </div>
            );
          })}
          <div>
            <h2 className="mb-2 text-[15px] font-bold">IV. Competencies</h2>
            <TableWrap>
              <table className="w-full min-w-[600px]">
                <thead><tr><th className={`${th} w-[34%]`}>Competency</th><th className={th}>Behavioral indicator</th>{!locked && <th className={`${th} w-14`} />}</tr></thead>
                <tbody>
                  {a.competencies.map((c) => (
                    <tr key={c.id}>
                      <td className={td}><input aria-label="Competency" disabled={locked} value={c.name} placeholder="e.g. Teamwork" onChange={(e) => update((d) => { const x = d.apcr.competencies.find((y) => y.id === c.id); if (x) x.name = e.target.value; })} className={input} /></td>
                      <td className={td}><input aria-label="Behavioral indicator" disabled={locked} value={c.indicator} placeholder="What good performance looks like" onChange={(e) => update((d) => { const x = d.apcr.competencies.find((y) => y.id === c.id); if (x) x.indicator = e.target.value; })} className={input} /></td>
                      {!locked && <td className={td}><button type="button" aria-label="Delete competency" onClick={() => update((d) => { d.apcr.competencies = d.apcr.competencies.filter((x) => x.id !== c.id); })} className="rounded-md border border-slate-300 p-2 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            {!locked && <Button size="sm" className="mt-2" onClick={() => update((d) => { d.apcr.competencies.push({ id: uid("c"), name: "", indicator: "" }); })}><Plus className="h-4 w-4" /> Add a competency</Button>}
          </div>
          {!locked && incomplete && <Card className="text-[13px] text-slate-600">Fill in the task, measure and target of every row before submitting.</Card>}
        </div>
      )}
    </>
  );
}
