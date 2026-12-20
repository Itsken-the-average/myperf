// Create APCR: the OME Director makes the APCR for the whole campus. The + and trash bin are only here.
// While it is a draft, rows can be added, typed in and deleted. "Confirm APCR" makes it final, then it can be assigned.
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "../../store/Store";
import { addApcrRow, confirmApcrDraft } from "../../store/actions";
import { SECTIONS, type ApcrDoc, type ApcrTask, type State } from "../../data/types";
import { apcrGrid, APCR_FILE } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { fmtDate, uid } from "../../lib/format";
import { Button, Card, Cols, Modal, PageHeader, Pill, TableWrap, th, td } from "../../components/ui";
import { useNavigate } from "react-router-dom";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";

const input = "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] outline-none focus:border-brand-500 disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:text-slate-900";
type Which = "apcr" | "apcrNext";

export default function Apcr() {
  const { state, update, toast } = useStore();
  const [view, setView] = useState<"form" | "excel">("form");
  const [ask, setAsk] = useState<"confirm" | null>(null);
  const nav = useNavigate();
  const a: ApcrDoc = state.apcr;
  const isNext = false;
  // The current APCR can't be changed once it is approved; the new one can be edited while it is a draft.
  const locked = a.status !== "draft";
  const doc = (d: State) => (isNext ? d.apcrNext! : d.apcr);
  const set = (id: string, k: keyof ApcrTask, v: string) => update((d) => { const t = doc(d).tasks.find((x) => x.id === id); if (t) (t as any)[k] = v; });
  // Rows left completely empty are dropped when confirming; a row that is only half filled must be finished first.
  const filled = (t: ApcrTask) => !!(t.mfo.trim() || t.measure.trim() || t.target.trim());
  const incomplete = a.tasks.some((t) => filled(t) && (!t.mfo.trim() || !t.measure.trim() || !t.target.trim())) || !a.tasks.some(filled);
  const period = "1st Half 2027 (January to June)";

  const status = a.status === "approved" ? <Pill tone="green">Confirmed · {fmtDate(a.approvedAt)}</Pill> : <Pill tone="amber">Draft</Pill>;

  /** Delete a row. The last row of a section is cleared instead, so every section keeps one row. */
  const del = (t: ApcrTask, count: number) => update((d) => {
    const D = doc(d);
    if (count > 1) D.tasks = D.tasks.filter((x) => x.id !== t.id);
    else Object.assign(D.tasks.find((x) => x.id === t.id)!, { mfo: "", pap: "", measure: "", target: "" });
  });

  return (
    <>
      <PageHeader title="Create APCR" sub={`APCR for the whole campus · ${period}`} />
      {/* Tool row: between the title and the first section */}
      <div className="no-print -mt-2 mb-5 flex flex-wrap items-center gap-2">
        {status}
        <ViewSwitch view={view} onChange={setView} />
        <PrintMenu form="APCR" onExcel={() => downloadXlsx(APCR_FILE, apcrGrid(state, a))} />
      </div>

      {view === "excel" ? <SheetView grid={apcrGrid(state, a)} /> : (
        <div className="flex flex-col gap-6">
          {SECTIONS.map((sec) => {
            const rows = a.tasks.filter((t) => t.section === sec.key);
            return (
              <div key={sec.key}>
                <h2 className="mb-2 text-[15px] font-bold">{sec.label} · {sec.weight}%</h2>
                <TableWrap>
                  <table className="w-full min-w-[760px] table-fixed">
                    <Cols w={locked ? [36, 26, 26, 12] : [34, 24, 24, 12, 6]} />
                    <thead><tr><th className={th}>Task (MFO)</th><th className={th}>PAP</th><th className={th}>Measure</th><th className={th}>Target</th>{!locked && <th className={th}><span className="sr-only">Delete</span></th>}</tr></thead>
                    <tbody>
                      {rows.map((t) => (
                        <tr key={t.id}>
                          <td className={td}><input aria-label="Task" disabled={locked} value={t.mfo} placeholder="e.g. Publish research" onChange={(e) => set(t.id, "mfo", e.target.value)} className={input} /></td>
                          <td className={td}><input aria-label="PAP" disabled={locked} value={t.pap} placeholder="Program, activity or project" onChange={(e) => set(t.id, "pap", e.target.value)} className={input} /></td>
                          <td className={td}><input aria-label="Measure" disabled={locked} value={t.measure} placeholder="What is measured" onChange={(e) => set(t.id, "measure", e.target.value)} className={input} /></td>
                          <td className={td}><input aria-label="Target" disabled={locked} value={t.target} placeholder="e.g. 100%" onChange={(e) => set(t.id, "target", e.target.value)} className={input} /></td>
                          {!locked && <td className={td}><button type="button" aria-label={rows.length > 1 ? "Delete row" : "Clear row"} title={rows.length > 1 ? "Delete row" : "Clear row"} onClick={() => del(t, rows.length)} className="rounded-md border border-slate-300 p-2 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></td>}
                        </tr>
                      ))}
                      {rows.length === 0 && <tr><td colSpan={5} className={`${td} text-slate-500`}>No tasks.</td></tr>}
                    </tbody>
                  </table>
                </TableWrap>
                {!locked && <Button size="sm" className="mt-2" onClick={() => update((d) => addApcrRow(d, sec.key, isNext ? "apcrNext" : "apcr"))}><Plus className="h-4 w-4" /> Add a row</Button>}
              </div>
            );
          })}
          <div>
            <h2 className="mb-2 text-[15px] font-bold">IV. Competencies</h2>
            <TableWrap>
              <table className="w-full min-w-[600px] table-fixed">
                <Cols w={locked ? [34, 66] : [32, 62, 6]} />
                <thead><tr><th className={th}>Competency</th><th className={th}>Behavioral indicator</th>{!locked && <th className={th}><span className="sr-only">Delete</span></th>}</tr></thead>
                <tbody>
                  {a.competencies.map((c) => (
                    <tr key={c.id}>
                      <td className={td}><input aria-label="Competency" disabled={locked} value={c.name} placeholder="e.g. Teamwork" onChange={(e) => update((d) => { const x = doc(d).competencies.find((y) => y.id === c.id); if (x) x.name = e.target.value; })} className={input} /></td>
                      <td className={td}><input aria-label="Behavioral indicator" disabled={locked} value={c.indicator} placeholder="What good performance looks like" onChange={(e) => update((d) => { const x = doc(d).competencies.find((y) => y.id === c.id); if (x) x.indicator = e.target.value; })} className={input} /></td>
                      {!locked && <td className={td}><button type="button" aria-label="Delete competency" onClick={() => update((d) => { const D = doc(d); if (D.competencies.length > 1) D.competencies = D.competencies.filter((x) => x.id !== c.id); else Object.assign(D.competencies[0], { name: "", indicator: "" }); })} className="rounded-md border border-slate-300 p-2 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            {!locked && <Button size="sm" className="mt-2" onClick={() => update((d) => { doc(d).competencies.push({ id: uid("c"), name: "", indicator: "" }); })}><Plus className="h-4 w-4" /> Add a competency</Button>}
          </div>
        </div>
      )}

      {!locked && (
        <div className="no-print sticky bottom-0 z-20 mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
          <div className="min-w-0 flex-1">
            <div className="font-bold">{a.tasks.filter(filled).length} tasks in this APCR</div>
            <div className="text-xs text-slate-500">{incomplete ? "Fill in the task, measure and target of every row first." : "Nothing is final until you confirm. After confirming, you can assign it."}</div>
          </div>
          <Button variant="primary" disabled={incomplete} onClick={() => setAsk("confirm")}>Confirm APCR</Button>
        </div>
      )}
      {ask === "confirm" && (
        <Modal open onClose={() => setAsk(null)} title="Confirm the APCR?" width={460} center
          footer={<><Button onClick={() => setAsk(null)}>Cancel</Button><Button variant="primary" onClick={() => { update(confirmApcrDraft); setAsk(null); toast("APCR confirmed. You can now assign it."); nav("/ome/assign"); }}>Yes, confirm</Button></>}>
          <p className="text-sm">The APCR with {a.tasks.filter(filled).length} tasks becomes final for {period}. After this you can't add, edit or delete rows. Next step: <b>Assign APCR</b>.</p>
          {a.tasks.some((t) => !filled(t)) && <p className="text-xs text-slate-500">Empty rows will be left out.</p>}
        </Modal>
      )}
    </>
  );
}
