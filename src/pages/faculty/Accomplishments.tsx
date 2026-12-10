// Accomplishments: the employee encodes the result, evidence and self-rating
// for each target, then submits the IPCR.
import { useState } from "react";
import { CalendarDays, Paperclip } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, Field, LoadingState, Modal, Note, PageHeader, Toast, inputCls } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { useLoading } from "../../lib/useLoading";
import type { IpcrRow } from "../../types";

const scale = ["", "1", "2", "3", "4", "5"];

export default function Accomplishments() {
  const { state, update } = useStore();
  const loading = useLoading();
  const s = state.ipcrStatus;
  const editable = s === "Agreed";
  const [edit, setEdit] = useState<IpcrRow | null>(null);
  const [form, setForm] = useState({ result: "", q: "", e: "", t: "", files: 0 });
  const [err, setErr] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");
  const done = state.ipcrRows.filter((r) => r.result !== null && r.self.q !== null && r.self.e !== null && r.self.t !== null).length;
  const total = state.ipcrRows.length;

  function open(r: IpcrRow) {
    setEdit(r); setErr({});
    setForm({ result: r.result?.toString() ?? "", q: r.self.q?.toString() ?? "", e: r.self.e?.toString() ?? "", t: r.self.t?.toString() ?? "", files: r.files });
  }

  function save() {
    const e: Record<string, string> = {};
    const n = Number(form.result);
    if (form.result.trim() === "" || !Number.isFinite(n) || n < 0) e.result = "Enter your result as a number (0 or more).";
    if (!form.q) e.q = "Pick 1 to 5."; if (!form.e) e.e = "Pick 1 to 5."; if (!form.t) e.t = "Pick 1 to 5.";
    if (form.files === 0) e.files = "Attach at least one evidence file.";
    setErr(e);
    if (Object.keys(e).length || !edit) return;
    update((d) => {
      const r = d.ipcrRows.find((x) => x.id === edit.id)!;
      r.result = n; r.files = form.files; r.self = { q: +form.q, e: +form.e, t: +form.t };
    });
    setEdit(null); setToast("Result saved");
  }

  if (!loading && (s === "For your review" || s === "Change requested")) {
    return (
      <>
        <PageHeader title="Accomplishments" subtitle="Add your result for each target and rate yourself. Then submit your IPCR." />
        <Card><EmptyState title="Agree to your IPCR first" message="You can encode accomplishments after you agree to the targets your Dean prepared."
          action={<Link to="/my-ipcr" className="inline-flex min-h-12 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white">Go to My IPCR</Link>} /></Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Accomplishments" subtitle="Add your result for each target and rate yourself. Then submit your IPCR."
        actions={<>
          <Button variant="secondary" onClick={() => window.print()}>Print preview</Button>
          {editable && <Button disabled={done < total} onClick={() => setConfirm(true)} title={done < total ? "Finish every row first" : ""}>Submit IPCR</Button>}
        </>} />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          {!editable && <Alert kind="success">Your IPCR was submitted{state.ipcrSubmittedOn ? ` on ${state.ipcrSubmittedOn}` : ""}. It is now locked for your Dean's rating.</Alert>}
          <Card>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 items-center gap-4">
                <span className="whitespace-nowrap font-semibold text-slate-900">{done} of {total} rows done</span>
                <span className="h-2 max-w-xs flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full bg-emerald-500" style={{ width: `${(done / total) * 100}%` }} /></span>
              </div>
              <span className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays className="h-4 w-4" /> Due January 10, 2027</span>
            </div>
          </Card>
          <FormTableShell head={<>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Your result</th>
            <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">Q</th>
            <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">E</th>
            <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">T</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Evidence</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Status</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Action</th>
          </>}>
            {toLines(state.ipcrRows).map((l, i) => {
              if (l.kind === "band") return <BandRow key={i} label={l.label} weight={l.weight} cols={9} weightCol={9} />;
              if (l.kind === "group") return <GroupRow key={i} label={l.label} cols={9} />;
              const r = l.row; const ok = r.result !== null && r.self.q !== null;
              return (
                <tr key={r.id}>
                  <MfoCell code={r.code} mfo={r.mfo} sub={r.measure} />
                  <td className="px-4 py-2.5 text-right font-semibold">{r.target}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{r.result ?? "—"}</td>
                  <td className="px-3 py-2.5 text-center">{r.self.q ?? "–"}</td>
                  <td className="px-3 py-2.5 text-center">{r.self.e ?? "–"}</td>
                  <td className="px-3 py-2.5 text-center">{r.self.t ?? "–"}</td>
                  <td className="px-4 py-2.5 text-slate-600">{r.files ? <span className="inline-flex items-center gap-1"><Paperclip className="h-3.5 w-3.5" />{r.files} {r.files > 1 ? "files" : "file"}</span> : "—"}</td>
                  <td className="px-4 py-2.5"><Badge tone={ok ? "green" : "yellow"}>{ok ? "Done" : "To do"}</Badge></td>
                  <td className="px-4 py-2.5 text-right">{editable && <Button variant="link" onClick={() => open(r)}>{ok ? "Edit" : "Add result"}</Button>}</td>
                </tr>
              );
            })}
          </FormTableShell>
          <Note>Q, E, T here are your self-rating, 1 (lowest) to 5 (highest). Your Dean gives the final rating.</Note>
        </div>
      )}

      <Modal open={!!edit} title={edit ? `${edit.code} ${edit.mfo}` : ""} subtitle={edit ? `${edit.measure} · target ${edit.target}` : ""} onClose={() => setEdit(null)}
        footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save result</Button></>}>
        <div className="space-y-4">
          <Field label="Your result (actual accomplishment)" required error={err.result}><input inputMode="numeric" className={inputCls} value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} /></Field>
          <div className="grid grid-cols-3 gap-3">
            {(["q", "e", "t"] as const).map((k) => (
              <Field key={k} label={k === "q" ? "Quality" : k === "e" ? "Efficiency" : "Timeliness"} required error={err[k]}>
                <select className={inputCls} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>
                  {scale.map((v) => <option key={v} value={v}>{v || "–"}</option>)}
                </select>
              </Field>
            ))}
          </div>
          <Field label="Evidence files" required error={err.files} hint={form.files ? `${form.files} file(s) attached` : "PDF or photo of your proof"}>
            <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx" className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:font-semibold file:text-brand-600"
              onChange={(e) => setForm({ ...form, files: form.files + (e.target.files?.length ?? 0) })} />
          </Field>
        </div>
      </Modal>

      <ConfirmDialog open={confirm} title="Submit your IPCR?" confirmLabel="Yes, submit" cancelLabel="Not yet"
        message="Your Dean will rate it next. You cannot change your results after you submit."
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          update((d) => {
            d.ipcrStatus = "Submitted"; d.ipcrSubmittedOn = "January 4, 2027";
            pushNotice(d, "Dean", "Juan Dela Cruz submitted his IPCR", "Waiting for your rating", "inbox");
            pushNotice(d, "Faculty", "Your IPCR was submitted", "Counted as on time", "inbox");
          });
          setConfirm(false); setToast("IPCR submitted to your Dean");
        }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
