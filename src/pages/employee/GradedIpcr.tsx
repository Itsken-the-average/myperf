// Graded IPCR: the final IPCR in the official Excel layout. Print, Excel, PDF. Agree or appeal.
import { useState } from "react";
import { Download, FileText, Printer, Star } from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import { agreeIpcr, fileAppeal } from "../../store/actions";
import { ipcrFormOf, ipcrTasksOf, raterOf } from "../../store/selectors";
import { addDays, fmtDate } from "../../lib/format";
import { adjectival, f2, totalOf } from "../../lib/rating";
import { ipcrGrid, ipcrFile } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { Button, Empty, PageHeader, Pill } from "../../components/ui";
import { SheetView } from "../../components/SheetView";
import { AgreeBar } from "../../components/AgreeBar";
import { AppealModal } from "../../components/AppealModal";

export default function GradedIpcr() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [appealOpen, setAppealOpen] = useState(false);
  const form = ipcrFormOf(state, me.id);
  const tasks = ipcrTasksOf(state, me.id);
  const rater = raterOf(state, me.id);
  const total = totalOf(tasks);
  const myAppeal = state.appeals.find((a) => a.form === "IPCR" && a.filedBy === me.id);

  if (form.status !== "graded") {
    return (<><PageHeader title="Graded IPCR" /><Empty icon={<Star className="h-8 w-8" />} title="Your IPCR is not graded yet"
      text={form.status === "submitted" ? `${rater?.name} is grading your IPCR. It shows here once the grades are submitted.` : "Submit your IPCR first. It shows here after your Dean or Head grades it."} /></>);
  }

  const until = addDays(form.gradedAt!, 10);
  return (
    <>
      <PageHeader title="Graded IPCR" right={<>
        <Pill tone="dark">Graded · {fmtDate(form.gradedAt)}</Pill>
        <Button className="no-print" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
        <Button className="no-print" onClick={() => { downloadXlsx(ipcrFile(state, me.id), ipcrGrid(state, me.id, true)); toast("Excel file downloaded."); }}><Download className="h-4 w-4" /> Download as Excel (.xlsx)</Button>
        <Button className="no-print" variant="primary" onClick={() => window.print()}><FileText className="h-4 w-4" /> Export as PDF</Button>
      </>} />
      <div className="mb-4"><SheetView grid={ipcrGrid(state, me.id, true)} /></div>
      <AgreeBar total={total} from={`${rater?.name} (${rater?.role === "dean" ? "Dean" : "Head"})`} until={until} decision={form.decision} decidedAt={form.decidedAt}
        appealNo={myAppeal?.no} onAgree={() => { update((d) => agreeIpcr(d, me.id)); toast("Thank you. Your answer was saved."); }} onAppeal={() => setAppealOpen(true)} />
      <AppealModal open={appealOpen} onClose={() => setAppealOpen(false)} title="Appeal your rating" byId={me.id}
        ratingLine={`Your rating: ${f2(total)} · ${adjectival(total)} · rated by ${rater?.name} · ${fmtDate(form.gradedAt)}`}
        tasks={tasks} until={until} goesTo={`${rater?.name}, ${rater?.role === "dean" ? "Dean" : "Head"} · ${me.office}`}
        onSubmit={(p) => { update((d) => fileAppeal(d, { form: "IPCR", filedBy: me.id, office: me.office!, ...p })); toast("Appeal filed. OHRM logged it and sent it to " + rater?.name + "."); }} />
    </>
  );
}
