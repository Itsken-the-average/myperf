// Read-only office OPCR with a Form view | Excel view switch (Reports, OME review).
import { useState, type ReactNode } from "react";
import { FileSpreadsheet } from "lucide-react";
import { useStore } from "../store/Store";
import { deptByCode, nameOf, officeByCode, opcrFormOf, opcrTasksOf, userById } from "../store/selectors";
import { SECTIONS } from "../data/types";
import { Button, Cols, Modal, Pill, th, td } from "./ui";
import { ViewSwitch } from "./FormTools";
import { SheetView } from "./SheetView";
import { EvidenceButton } from "./EvidenceButton";
import { avgOf, f2, scoreOf } from "../lib/rating";
import { downloadXlsx } from "../lib/sheet";
import { opcrCode, opcrFile, opcrGrid } from "../lib/forms";

export function OpcrViewModal({ office, onClose, footer }: { office: string | null; onClose: () => void; footer?: ReactNode }) {
  const { state, toast } = useStore();
  const [view, setView] = useState<"form" | "excel">("form");
  if (!office) return null;
  const o = officeByCode(state, office)!;
  const tasks = opcrTasksOf(state, office);
  const form = opcrFormOf(state, office);
  const graded = form.status === "graded";
  const who = (ids: string[]) => ids.map((x) => (o.kind === "college" ? deptByCode(state, x)?.code ?? x : nameOf(state, x).split(" ").slice(-1)[0])).join(", ") || "—";
  return (
    <Modal open onClose={onClose} title={`${o.code} · Office OPCR`} sub={`${opcrCode(office)} · ${userById(state, o.headId)?.name} · ${graded ? "Graded" : form.status === "submitted" ? "Submitted" : "Not submitted"}`} width={1000} footer={footer}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch view={view} onChange={setView} />
        <Button onClick={() => { downloadXlsx(opcrFile(state, office), opcrGrid(state, office, graded)); toast("Excel file downloaded."); }}>
          <FileSpreadsheet className="h-4 w-4" /> Download Excel
        </Button>
      </div>
      {view === "excel" ? <SheetView grid={opcrGrid(state, office, graded)} maxHeight={480} /> : SECTIONS.map((sec) => {
        const rows = tasks.filter((t) => t.section === sec.key);
        if (!rows.length) return null;
        return (
          <div key={sec.key}>
            <div className="mb-1.5 text-[13px] font-bold">{sec.label} · {sec.weight}%</div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[720px] table-fixed">
                <Cols w={graded ? [27, 8, 8, 15, 7, 10, 5, 5, 5, 5, 5] : [32, 11, 11, 20, 11, 15]} />
                <thead><tr><th className={th}>Task</th><th className={th}>Target</th><th className={th}>Actual</th><th className={th}>Accountable</th><th className={th}>Weight</th><th className={th}>Evidence</th>
                  {graded && <><th className={th}>Q</th><th className={th}>E</th><th className={th}>T</th><th className={th}>A</th><th className={th}>Score</th></>}</tr></thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id}>
                      <td className={td}>{t.task}</td><td className={td}>{t.target}</td><td className={td}>{t.ratedActual || t.actual || "—"}</td><td className={td}>{who(t.assignees)}</td><td className={td}>{t.weight}%</td>
                      <td className={td}>{t.evidence.length ? <EvidenceButton files={t.evidence} /> : <Pill>None yet</Pill>}</td>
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
    </Modal>
  );
}
