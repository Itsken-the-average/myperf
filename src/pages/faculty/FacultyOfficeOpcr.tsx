// Office OPCR (read only for faculty). Rows marked "Includes you" go to the IPCR.
import { useState } from "react";
import { useStore, pushNotice } from "../../store/AppStore";
import { Badge, Button, Card, Field, LoadingState, Modal, Note, PageHeader, Toast, inputCls } from "../../components/ui";
import { FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { useLoading } from "../../lib/useLoading";

export default function FacultyOfficeOpcr() {
  const { state, update } = useStore();
  const loading = useLoading();
  const opcr = state.opcrs.find((o) => o.office === "Office A")!;
  const chosen = state.ipcrRows.some((r) => r.source === "You chose");
  const [pick, setPick] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState("");

  const forYou = (acc: string, id: string) => {
    if (acc === "All faculty" || acc === "All personnel") return <Badge tone="blue">Includes you</Badge>;
    if (acc === "Open to faculty") return chosen ? <Badge tone="green">You chose this</Badge> : <Button size="sm" variant="secondary" onClick={() => setPick(id)}>Choose task</Button>;
    return null;
  };

  return (
    <>
      <PageHeader title="Office OPCR" subtitle={'Office A\'s approved targets. Rows marked "Includes you" come to your IPCR.'} />
      {loading ? <LoadingState /> : (
        <>
          <Card className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-bold text-slate-900">{opcr.code}</p><p className="text-xs text-slate-500">Office A · July to December 2026 · Approved by the University Chancellor on July 15, 2026</p></div>
              <Badge tone="green">Approved</Badge>
            </div>
          </Card>
          <FormTableShell head={<>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">PAP</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Office target</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Accountable</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">For you</th>
          </>}>
            {toLines(opcr.rows).map((l, i) =>
              l.kind === "band" ? <tr key={i} className="bg-band"><td colSpan={5} className="px-4 py-2 text-xs font-bold text-amber-900">{l.label}</td></tr>
              : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={5} />
              : (
                <tr key={l.row.id}>
                  <MfoCell code={l.row.code} mfo={l.row.mfo} sub={l.row.measure} />
                  <td className="px-4 py-2.5 text-slate-600">{l.row.pap}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{l.row.target}</td>
                  <td className="px-4 py-2.5 text-slate-600">{l.row.accountable}</td>
                  <td className="px-4 py-2.5 text-right">{forYou(l.row.accountable, l.row.id)}</td>
                </tr>
              ))}
          </FormTableShell>
          <Note>Choosing an open task is optional. Your Dean approves it before it joins your IPCR.</Note>
        </>
      )}
      <Modal open={!!pick} title="Choose this task" subtitle="Your Dean will approve or decline your pick." onClose={() => setPick(null)}
        footer={<><Button variant="secondary" onClick={() => setPick(null)}>Cancel</Button>
          <Button onClick={() => {
            update((s) => {
              s.requests.unshift({ id: `q${Date.now()}`, empId: "20240001", name: "Juan Dela Cruz", initials: "JD", type: "Task pick", title: "R.2 Research outputs", detail: "Open task · office target 12", sent: "Today", status: "pending", reason });
              pushNotice(s, "Dean", "Juan Dela Cruz chose an open task", "R.2 Research outputs", "hand");
            });
            setPick(null); setReason(""); setToast("Task pick sent to your Dean");
          }}>Send to Dean</Button></>}>
        <Field label="Why do you want this task? (optional)"><textarea rows={3} className={`${inputCls} py-2`} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
