// Dean / Head: add office evidence to each OPCR task, then submit to the OVCAA.
// After the OVC rates it, the Dean / Head agrees or appeals here.
import { useRef, useState } from "react";
import { Link2, Upload, X } from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import { agreeOpcr, attachOpcrEvidence, fileAppeal, removeOpcrEvidence, submitOpcr, setOpcrActual } from "../../store/actions";
import { checkerOf, nameOf, officeByCode, opcrFormOf, opcrTasksOf } from "../../store/selectors";
import type { FileRef, OpcrTask } from "../../data/types";
import { nowISO } from "../../lib/clock";
import { addDays, fileSize, fmtDate, fmtDateTime, uid } from "../../lib/format";
import { adjectival, avgOf, f2, scoreOf, totalOf } from "../../lib/rating";
import { opcrGrid, opcrFile } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { EvidenceButton } from "../../components/EvidenceButton";
import { Button, Card, FileChip, Menu, MenuItem, Modal, PageHeader, Pill, TableWrap, td, th } from "../../components/ui";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";
import { AgreeBar } from "../../components/AgreeBar";
import { AppealModal } from "../../components/AppealModal";
import { FilePreview } from "../../components/FilePreview";

export default function SubmitOpcr() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const office = officeByCode(state, me.office)!;
  const form = opcrFormOf(state, office.code);
  const tasks = opcrTasksOf(state, office.code);
  const checker = checkerOf(state, office.code);
  const ovc = "OVCAA";
  const [view, setView] = useState<"form" | "excel">("form");
  const [attachFor, setAttachFor] = useState<OpcrTask | null>(null);
  const [appealOpen, setAppealOpen] = useState(false);
  const [preview, setPreview] = useState<FileRef | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadFor, setUploadFor] = useState<string | null>(null);
  const withEv = tasks.filter((t) => t.evidence.length > 0).length;
  const total = totalOf(tasks);
  const graded = form.status === "graded";
  const open = form.status === "open";
  const myAppeal = state.appeals.find((a) => a.form === "OPCR" && a.office === office.code);

  const head = (
    <PageHeader title="Submit office OPCR" sub={graded ? `Rated by ${ovc} (${nameOf(state, form.gradedBy)}) on ${fmtDate(form.gradedAt)}` : undefined}
      right={<>
        {graded ? <Pill tone="dark">Rated · {f2(total)}</Pill> : form.status === "submitted" ? <Pill tone="blue">Submitted · {fmtDate(form.submittedAt)}</Pill> : <Pill tone="dark">Due {fmtDate(state.deadlines.opcr + "T00:00:00")}</Pill>}
        <ViewSwitch view={view} onChange={setView} />
        <PrintMenu form="OPCR" onExcel={() => downloadXlsx(opcrFile(state, office.code), opcrGrid(state, office.code, graded))} />
      </>} />
  );

  if (view === "excel") return <>{head}<SheetView grid={opcrGrid(state, office.code, graded)} /></>;

  return (
    <>
      {head}
      <TableWrap className="print-area mb-4 overflow-visible">
        <table className="w-full min-w-[900px]">
          <thead><tr>
            <th className={`${th} w-[28%]`}>OPCR task</th><th className={th}>Measure</th><th className={th}>Target</th><th className={th}>Actual</th>
            {graded ? <><th className={th}>Q</th><th className={th}>E</th><th className={th}>T</th><th className={th}>A</th><th className={th}>Score</th></> : <th className={th}>Evidence</th>}
            {open && <th className={`${th} w-16`} />}
          </tr></thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td className={td}><div className="font-semibold">{t.task}</div><div className="text-xs text-slate-500">{t.section} · {t.weight}%</div></td>
                <td className={td}>{t.measure}</td>
                <td className={`${td} font-bold`}>{t.target}</td>
                <td className={td}>
                  {open ? <input aria-label={`Actual for ${t.task}`} value={t.actual ?? ""} onChange={(e) => update((d) => setOpcrActual(d, t.id, e.target.value))} placeholder="Enter actual"
                    className="h-9 w-full max-w-[110px] rounded-md border border-slate-300 px-2 text-[13px] outline-none placeholder:text-slate-400 focus:border-brand-500" />
                    : t.actual || <span className="text-xs text-slate-400">Not given</span>}
                </td>
                {graded ? <>
                  <td className={td}>{t.grade.q ?? "—"}</td><td className={td}>{t.grade.e ?? "—"}</td><td className={td}>{t.grade.t ?? "—"}</td>
                  <td className={td}>{f2(avgOf(t.grade))}</td><td className={`${td} font-bold`}>{f2(scoreOf(t.grade, t.weight))}</td>
                </> : (
                  <td className={td}>
                    {t.evidence.length === 0 ? <span className="text-xs text-slate-500">No evidence yet</span> : (
                      <EvidenceButton files={t.evidence} onOpen={setPreview}
                        note={(f) => (f.by === me.id ? "Own upload" : `From ${nameOf(state, f.by)}`)}
                        onRemove={open ? (f) => update((d) => removeOpcrEvidence(d, t.id, f.id)) : undefined} />
                    )}
                  </td>
                )}
                {open && (
                  <td className={td}>
                    <Menu button={(o, toggle) => (
                      <button type="button" aria-label={`Upload evidence for ${t.task}`} aria-expanded={o} onClick={toggle} className={`rounded-lg border p-2 ${o ? "border-brand-600 ring-2 ring-brand-100" : "border-slate-300"} hover:bg-slate-50`}><Upload className="h-4 w-4" /></button>
                    )}>
                      {(close) => (
                        <>
                          <MenuItem icon={<Link2 className="h-4 w-4" />} title="Attach evidence from employees' IPCRs" sub="For tasks your employees did" onClick={() => { close(); setAttachFor(t); }} />
                          <MenuItem icon={<Upload className="h-4 w-4" />} title="Upload my own evidence" sub="Images or PDFs from your computer" onClick={() => { close(); setUploadFor(t.id); fileInput.current?.click(); }} />
                        </>
                      )}
                    </Menu>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          {graded && <tfoot><tr className="bg-slate-50 font-bold"><td className={td}>Final OPCR rating</td><td className={td} colSpan={7}>{adjectival(total)}</td><td className={td}>{f2(total)}</td></tr></tfoot>}
        </table>
      </TableWrap>
      <input ref={fileInput} type="file" multiple accept="image/*,application/pdf" className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []).map((f) => ({ id: uid("f"), name: f.name, size: fileSize(f.size), uploadedAt: nowISO(), by: me.id }));
          if (uploadFor && files.length) { update((d) => attachOpcrEvidence(d, uploadFor, files)); toast(`${files.length} file(s) uploaded.`); }
          e.target.value = "";
        }} />

      {open && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold">{withEv} of {tasks.length} tasks have evidence</div>
            <div className="text-xs text-slate-500">Submitting sends this OPCR to the {ovc} for checking and rating. MyPerf saves the date and time.</div>
          </div>
          <Button variant="primary" disabled={withEv < tasks.length || tasks.length === 0} onClick={() => { update((d) => submitOpcr(d, office.code)); toast(`OPCR sent to the ${ovc}.`); }}>Submit to {ovc}</Button>
        </Card>
      )}
      {form.status === "submitted" && <Card className="text-sm">Sent to the {ovc} on {fmtDateTime(form.submittedAt)}. You will be notified when it is rated.</Card>}
      {graded && (
        <AgreeBar total={total} from={ovc} until={addDays(form.gradedAt!, 10)} decision={form.decision} decidedAt={form.decidedAt} appealNo={myAppeal?.no}
          onAgree={() => { update((d) => agreeOpcr(d, office.code)); toast("Thank you. Your answer was saved."); }} onAppeal={() => setAppealOpen(true)} />
      )}

      <AppealModal open={appealOpen} onClose={() => setAppealOpen(false)} title="Appeal the office rating" byId={me.id}
        ratingLine={`Office rating: ${f2(total)} · ${adjectival(total)} · rated by ${ovc} · ${fmtDate(form.gradedAt)}`}
        tasks={tasks} until={form.gradedAt ? addDays(form.gradedAt, 10) : nowISO()} goesTo={`${ovc} · ${checker?.name}`}
        onSubmit={(p) => { update((d) => fileAppeal(d, { form: "OPCR", filedBy: me.id, office: office.code, ...p })); toast("Appeal filed. OHRM logged it and sent it to the " + ovc + "."); }} />

      {attachFor && <AttachModal task={attachFor} onClose={() => setAttachFor(null)} />}
      <FilePreview file={preview} onClose={() => setPreview(null)} />
    </>
  );
}

/** Pick files from the employees' IPCR tasks that came from this OPCR task. */
function AttachModal({ task, onClose }: { task: OpcrTask; onClose: () => void }) {
  const { state, update, toast } = useStore();
  const files = state.ipcrTasks.filter((t) => t.opcrTaskId === task.id).flatMap((t) => t.evidence.map((f) => ({ f, owner: t.ownerId })));
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <Modal open onClose={onClose} title="Attach evidence from employees' IPCRs" sub={task.task} width={620}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!picked.length}
        onClick={() => { update((d) => attachOpcrEvidence(d, task.id, files.filter((x) => picked.includes(x.f.id)).map((x) => x.f))); toast(`${picked.length} file(s) attached.`); onClose(); }}>Attach ({picked.length})</Button></>}>
      {files.length === 0 ? <p className="text-sm text-slate-500">No employee has uploaded evidence for this task yet.</p> : (
        <ul className="flex flex-col gap-2">
          {files.map(({ f, owner }) => {
            const already = task.evidence.some((e) => e.id === f.id);
            return (
              <li key={f.id}>
                <label className={`flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 ${already ? "opacity-60" : "cursor-pointer hover:bg-slate-50"}`}>
                  <input type="checkbox" disabled={already} checked={already || picked.includes(f.id)} className="h-4 w-4 accent-brand-600"
                    onChange={() => setPicked((p) => (p.includes(f.id) ? p.filter((x) => x !== f.id) : [...p, f.id]))} />
                  <span className="min-w-0 flex-1"><span title={f.name} className="block truncate text-[13px] font-semibold">{f.name}</span><span className="block truncate text-xs text-slate-500">{nameOf(state, owner)} · {fmtDateTime(f.uploadedAt)}</span></span>
                  {already && <Pill>Attached</Pill>}
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
