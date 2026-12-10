// My IPCR: targets prepared by the Dean. The employee agrees or asks for a change.
import { useState } from "react";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Badge, Button, Card, ConfirmDialog, Field, LoadingState, Modal, PageHeader, Toast, inputCls } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { useLoading } from "../../lib/useLoading";
import type { Tone } from "../../components/ui";

const IPCR_CODE = "MSUN-OFA-IPCR-T-001-2026-REV00";

export const statusTone: Record<string, Tone> = {
  "For your review": "yellow", "Change requested": "yellow", Agreed: "blue", Submitted: "blue", "Sent to the OHRM": "blue", Validated: "green", Released: "green",
};

export default function MyIpcr() {
  const { state, update } = useStore();
  const loading = useLoading();
  const s = state.ipcrStatus;
  const canAct = s === "For your review";
  const [ask, setAsk] = useState(false);
  const [agree, setAgree] = useState(false);
  const [rowId, setRowId] = useState("i2");
  const [proposed, setProposed] = useState("");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<{ p?: string; r?: string }>({});
  const [toast, setToast] = useState("");
  const row = state.ipcrRows.find((r) => r.id === rowId)!;
  const total = state.ipcrRows.reduce((a, r) => a + r.weight, 0);

  function sendChange() {
    const e: typeof err = {};
    const n = Number(proposed);
    if (!proposed.trim() || !Number.isFinite(n) || n <= 0) e.p = "Enter a number greater than 0.";
    else if (n === row.target) e.p = "This is the same as the current target.";
    if (!reason.trim()) e.r = "Tell your Dean why.";
    setErr(e);
    if (Object.keys(e).length) return;
    update((d) => {
      d.ipcrStatus = "Change requested";
      d.requests.unshift({ id: `q${Date.now()}`, empId: "20240001", name: "Juan Dela Cruz", initials: "JD", type: "Target change", title: `${row.code} ${row.mfo}`, detail: `Target ${row.target} → ${n}`, sent: "Today", status: "pending", rowId: row.id, newTarget: n, reason });
      pushNotice(d, "Dean", "Juan Dela Cruz asked to change a target", `${row.code} ${row.mfo} · ${row.target} → ${n}`, "pencil");
    });
    setAsk(false); setProposed(""); setReason(""); setToast("Change request sent to your Dean");
  }

  return (
    <>
      <PageHeader title="My IPCR" subtitle="Your Dean prepared these targets from the OPCR. Check them, then agree or ask for a change."
        actions={canAct && <>
          <Button variant="secondary" onClick={() => setAsk(true)}>Ask for a change</Button>
          <Button onClick={() => setAgree(true)}>Agree to IPCR</Button>
        </>} />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          {s === "Change requested" && <Alert kind="info">Your change request is with your Dean. You can agree once your Dean answers.</Alert>}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-slate-900">{IPCR_CODE}</p>
                <p className="text-xs text-slate-500">July to December 2026 · Prepared by your Dean on July 24, 2026{state.ipcrVersion ? ` · Locked as version ${state.ipcrVersion}` : ""}</p>
              </div>
              <Badge tone={statusTone[s]}>{s}</Badge>
            </div>
          </Card>
          <FormTableShell head={<>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Measure</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Weight</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Where it came from</th>
          </>} foot={<tr><td colSpan={3} className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Total weight</td><td className="px-4 py-3 font-bold">{total}%</td><td /></tr>}>
            {toLines(state.ipcrRows).map((l, i) =>
              l.kind === "band" ? <BandRow key={i} label={l.label} weight={l.weight} cols={5} weightCol={3} />
              : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={5} />
              : (
                <tr key={l.row.id}>
                  <MfoCell code={l.row.code} mfo={l.row.mfo} sub={l.row.sub} />
                  <td className="px-4 py-2.5 text-slate-600">{l.row.measure}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{l.row.target}</td>
                  <td className="px-4 py-2.5">{l.row.weight}%</td>
                  <td className="px-4 py-2.5"><Badge tone={l.row.source === "You chose" ? "blue" : "gray"}>{l.row.source}</Badge></td>
                </tr>
              ))}
          </FormTableShell>
        </div>
      )}

      <Modal open={ask} title="Ask your Dean for a change" subtitle="Your Dean can accept it or keep the target." onClose={() => setAsk(false)}
        footer={<><Button variant="secondary" onClick={() => setAsk(false)}>Cancel</Button><Button onClick={sendChange}>Send to Dean</Button></>}>
        <div className="space-y-4">
          <Field label="Target to change">
            <select className={inputCls} value={rowId} onChange={(e) => setRowId(e.target.value)}>
              {state.ipcrRows.map((r) => <option key={r.id} value={r.id}>{r.code} {r.mfo} · {r.measure}</option>)}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Current target"><input className={inputCls} value={row.target} disabled /></Field>
            <Field label="Your proposed target" required error={err.p}><input inputMode="numeric" className={inputCls} value={proposed} onChange={(e) => setProposed(e.target.value)} /></Field>
          </div>
          <Field label="Reason" required error={err.r}><textarea rows={3} className={`${inputCls} py-2`} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        </div>
      </Modal>

      <ConfirmDialog open={agree} title="Agree to your IPCR?" confirmLabel="Yes, I agree" cancelLabel="Not yet"
        message="Your targets will be locked as version 1. After this you can encode your accomplishments."
        onCancel={() => setAgree(false)}
        onConfirm={() => {
          update((d) => {
            d.ipcrStatus = "Agreed"; d.ipcrVersion = 1; d.cascade["20240001"] = "Agreed";
            pushNotice(d, "Dean", "Juan Dela Cruz agreed to his IPCR", "Locked as version 1", "check");
            pushNotice(d, "Faculty", "You agreed to your IPCR", "Locked as version 1", "check");
          });
          setAgree(false); setToast("You agreed to your IPCR");
        }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
