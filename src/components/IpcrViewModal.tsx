// Read-only IPCR with a Form view | Excel view switch (Monitoring, Reports, OME review, Appeals).
import { useState, type ReactNode } from "react";
import { FileSpreadsheet } from "lucide-react";
import { useStore } from "../store/Store";
import { ipcrFormOf, ipcrTasksOf, isDone, userById } from "../store/selectors";
import { SECTIONS } from "../data/types";
import { Button, Cols, Modal, Pill, th, td } from "./ui";
import { ViewSwitch } from "./FormTools";
import { SheetView } from "./SheetView";
import { EvidenceButton } from "./EvidenceButton";
import { fmtDate } from "../lib/format";
import { avgOf, f2, scoreOf } from "../lib/rating";
import { downloadXlsx } from "../lib/sheet";
import { ipcrCode, ipcrFile, ipcrGrid } from "../lib/forms";

export function IpcrViewModal({ ownerId, onClose, footer }: { ownerId: string | null; onClose: () => void; footer?: ReactNode }) {
  const { state, toast } = useStore();
  const [view, setView] = useState<"form" | "excel">("form");
  if (!ownerId) return null;
  const u = userById(state, ownerId)!;
  const tasks = ipcrTasksOf(state, ownerId);
  const form = ipcrFormOf(state, ownerId);
  const graded = form.status === "graded";
  const status = form.status === "open" ? "Not submitted" : form.status === "submitted" ? "Submitted" : "Graded";
  return (
    <Modal open onClose={onClose} title={`${u.name} · IPCR`} sub={`${ipcrCode(state, ownerId)} · ${u.position} · ${u.dept ?? u.office} · ${status}`} width={1000} footer={footer}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch view={view} onChange={setView} />
        <Button onClick={() => { downloadXlsx(ipcrFile(state, ownerId), ipcrGrid(state, ownerId, graded)); toast("Excel file downloaded."); }}>
          <FileSpreadsheet className="h-4 w-4" /> Download Excel
        </Button>
      </div>
      {view === "excel" ? <SheetView grid={ipcrGrid(state, ownerId, graded)} maxHeight={480} /> : SECTIONS.map((sec) => {
        const rows = tasks.filter((t) => t.section === sec.key);
        if (!rows.length) return null;
        return (
          <div key={sec.key}>
            <div className="mb-1.5 text-[13px] font-bold">{sec.label} · {sec.weight}%</div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[720px] table-fixed">
                <Cols w={graded ? [24, 15, 8, 8, 7, 10, 5, 5, 5, 6, 7] : [30, 21, 12, 12, 11, 14]} />
                <thead><tr><th className={th}>Task</th><th className={th}>Measure</th><th className={th}>Target</th><th className={th}>Actual</th><th className={th}>Weight</th><th className={th}>Evidence</th>
                  {graded && <><th className={th}>Q</th><th className={th}>E</th><th className={th}>T</th><th className={th}>A</th><th className={th}>Score</th></>}</tr></thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id}>
                      <td className={td}>{t.task}</td><td className={td}>{t.measure}</td><td className={td}>{t.target}</td><td className={td}>{t.ratedActual || t.actual || "—"}</td><td className={td}>{t.weight}%</td>
                      <td className={td}>{t.evidence.length ? <EvidenceButton files={t.evidence} /> : isDone(t) ? <Pill tone="green">Done</Pill> : <Pill>Not yet</Pill>}</td>
                      {graded && <><td className={td}>{t.grade.q ?? "—"}</td><td className={td}>{t.grade.e ?? "—"}</td><td className={td}>{t.grade.t ?? "—"}</td>
                        <td className={`${td} font-bold`}>{avgOf(t.grade) == null ? "—" : f2(avgOf(t.grade))}</td><td className={td}>{scoreOf(t.grade, t.weight) == null ? "—" : f2(scoreOf(t.grade, t.weight))}</td></>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
      {form.submittedAt && view === "form" && <p className="text-xs text-slate-500">Submitted {fmtDate(form.submittedAt)}{form.gradedAt ? ` · Graded ${fmtDate(form.gradedAt)}` : ""}</p>}
    </Modal>
  );
}
