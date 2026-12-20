import { useState } from "react";
import { useStore } from "../../store/Store";
import { nameOf, userById } from "../../store/selectors";
import { remindAppeal } from "../../store/actions";
import type { Appeal } from "../../data/types";
import { addDays, fmtDateTime } from "../../lib/format";
import { Button, Card, Chips, FileChip, Modal, PageHeader, Pill, SearchBox, Select, TableWrap, td, th, Cols, Field } from "../../components/ui";

export const appealTone = (a: Appeal) => (a.status === "New" ? "dark" : a.status === "Reviewing" ? "blue" : a.status === "Re-graded" && !a.decidedAt ? "amber" : "green");
export const appealLabel = (a: Appeal) => (a.status === "Kept" ? "Done · Kept" : a.status === "Re-graded" ? (a.decidedAt ? "Done · Re-graded" : "Re-grading") : a.status);
const isOpen = (a: Appeal) => !a.decidedAt;

export default function AppealsLog() {
  const { state, update, toast } = useStore();
  const [kind, setKind] = useState<"all" | "IPCR" | "OPCR">("all");
  const [office, setOffice] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | undefined>(state.appeals[0]?.id);
  const [viewing, setViewing] = useState(false);

  const shown = state.appeals.filter((a) => (kind === "all" || a.form === kind) && (office === "all" || a.office === office)
    && (status === "all" || (status === "open" ? isOpen(a) : !isOpen(a)))
    && (a.no + " " + nameOf(state, a.filedBy) + " " + a.office).toLowerCase().includes(q.toLowerCase()));
  const a = state.appeals.find((x) => x.id === sel);
  const reviewer = userById(state, a?.sentTo);

  const steps = a ? [
    { done: true, text: "Appeal filed by " + (a.form === "IPCR" ? nameOf(state, a.filedBy) : `${a.office} (${userById(state, a.filedBy)?.last})`), at: a.filedAt },
    { done: true, text: "Received and logged by OHRM", at: a.filedAt },
    { done: true, text: `Sent to ${reviewer?.name ?? "reviewer"}`, at: a.filedAt },
    ...a.reminders.map((r) => ({ done: true, text: "OHRM sent a reminder", at: r })),
    { done: !!a.decidedAt || a.status === "Re-graded", text: a.status === "Kept" ? "Decision: rating kept" : a.status === "Re-graded" ? "Decision: re-grade" : "Decision from the reviewer", at: a.decidedAt ?? `Due ${fmtDateTime(addDays(a.filedAt, 30)).split(" · ")[0]}` },
    { done: !!a.decidedAt, text: a.form === "IPCR" ? "Employee is told the result" : "Office is told the result", at: a.decidedAt ?? "After the decision" },
  ] : [];

  return (
    <>
      <PageHeader title="Appeals" sub="Every IPCR and OPCR appeal filed in MyPerf · 1st Half 2027" />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="Form"><Chips value={kind} onChange={setKind} items={[
          { key: "all", label: `All (${state.appeals.length})` },
          { key: "IPCR", label: `IPCR (${state.appeals.filter((x) => x.form === "IPCR").length})` },
          { key: "OPCR", label: `OPCR (${state.appeals.filter((x) => x.form === "OPCR").length})` },
        ]} /></Field>
        <Select label="Office" value={office} onChange={setOffice} className="w-40" options={[{ value: "all", label: "All offices" }, ...state.offices.map((o) => ({ value: o.code, label: o.code }))]} />
        <Select label="Status" value={status} onChange={setStatus} className="w-36" options={[{ value: "all", label: "All" }, { value: "open", label: "Open" }, { value: "done", label: "Done" }]} />
        <SearchBox label="Search" value={q} onChange={setQ} placeholder="Name or appeal no." className="w-56" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <TableWrap>
          <table className="w-full min-w-[620px] table-fixed">
            <Cols w={[16, 20, 9, 11, 24, 20]} />
            <thead><tr><th className={th}>Appeal no.</th><th className={th}>Filed by</th><th className={th}>Form</th><th className={th}>Sent to</th><th className={th}>Filed on</th><th className={th}>Status</th></tr></thead>
            <tbody>
              {shown.map((x) => (
                <tr key={x.id} onClick={() => setSel(x.id)} className={`cursor-pointer ${sel === x.id ? "bg-brand-50" : "hover:bg-slate-50"}`}>
                  <td className={`${td} whitespace-nowrap font-semibold`}>{x.no}</td>
                  <td className={td}><b>{x.form === "IPCR" ? nameOf(state, x.filedBy) : x.office}</b><div className="text-xs text-slate-500">{x.form === "IPCR" ? x.office : userById(state, x.filedBy)?.last}</div></td>
                  <td className={td}>{x.form}</td>
                  <td className={td}>{userById(state, x.sentTo)?.role.toUpperCase().replace("DEAN", "Dean").replace("HEAD", "Head")}</td>
                  <td className={`${td} whitespace-nowrap`}>{fmtDateTime(x.filedAt)}</td>
                  <td className={td}><Pill tone={appealTone(x)}>{appealLabel(x)}</Pill></td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-slate-500`}>No appeals.</td></tr>}
            </tbody>
          </table>
        </TableWrap>
        {a && (
          <Card className="h-fit">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div><h2 className="text-[17px] font-bold">{a.no}</h2><p className="text-xs text-slate-500">{a.form} appeal · 1st Half 2027</p></div>
              <Pill tone={appealTone(a)}>{appealLabel(a)}</Pill>
            </div>
            <div className="mb-4 rounded-lg bg-slate-50 p-3 text-[13px] leading-relaxed">
              <div><b>Filed by:</b> {a.form === "IPCR" ? `${nameOf(state, a.filedBy)} · ${a.office}` : `${a.office} · ${nameOf(state, a.filedBy)}`}</div>
              <div><b>Tasks:</b> {a.taskIds.length}</div>
            </div>
            <div className="mb-2 text-[13px] font-bold">Log</div>
            <ol className="mb-4 flex flex-col gap-3">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${s.done ? "bg-brand-600" : "border-2 border-slate-300 bg-white"}`} />
                  <div><div className="text-[13px] font-semibold">{s.text}</div><div className="text-xs text-slate-500">{s.at.includes("T") ? fmtDateTime(s.at) : s.at}</div></div>
                </li>
              ))}
            </ol>
            <div className="flex justify-end gap-2">
              <Button size="sm" onClick={() => setViewing(true)}>View appeal</Button>
              {isOpen(a) && a.status !== "Re-graded" && <Button size="sm" variant="primary" onClick={() => { update((d) => remindAppeal(d, a.id)); toast(`Reminder sent to ${reviewer?.name}.`); }}>Remind {reviewer?.last}</Button>}
            </div>
          </Card>
        )}
      </div>
      {a && (
        <Modal open={viewing} onClose={() => setViewing(false)} title={a.no} sub={`Filed ${fmtDateTime(a.filedAt)}`}>
          <div><div className="mb-1 text-[13px] font-bold">Reason</div><p className="text-sm leading-relaxed">{a.reason}</p></div>
          {a.files.length > 0 && <div className="flex flex-wrap gap-2">{a.files.map((f) => <FileChip key={f.id} file={f} />)}</div>}
          {a.reply && <div><div className="mb-1 text-[13px] font-bold">Reply from {reviewer?.name}</div><p className="text-sm">{a.reply}</p></div>}
        </Modal>
      )}
    </>
  );
}
