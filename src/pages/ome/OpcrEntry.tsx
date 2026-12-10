// OPCR Entry: the OME enters each office's OPCR from the APCR, then sends it to the Dean.
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2, Trash2 } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { officeAOpcr } from "../../data";
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, LoadingState, Modal, Note, PageHeader, Pager, SearchBox, TableCard, Tabs, Toast, Toolbar, inputCls, td, th } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { useLoading } from "../../lib/useLoading";
import type { OpcrRow, Section } from "../../types";

export default function OpcrEntry() {
  const { state } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const [tab, setTab] = useState<"drafts" | "sent">("drafts");
  const [q, setQ] = useState("");
  const drafts = state.opcrs.filter((o) => ["Not started", "OME draft"].includes(o.stage));
  const sent = state.opcrs.filter((o) => !["Not started", "OME draft"].includes(o.stage) && o.stage !== "Approved");
  const list = (tab === "drafts" ? drafts : sent).filter((o) => o.office.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="OPCR Entry" subtitle="Enter each office's OPCR from the APCR, then send it to the office's Dean for review." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={[{ key: "drafts", label: "Drafts", count: drafts.length }, { key: "sent", label: "Sent to the Dean", count: sent.length }]} />} right={<SearchBox value={q} onChange={setQ} placeholder="Search office" />} />
      {loading ? <Card><LoadingState /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Office</th><th className={th}>Rows entered</th><th className={th}>Last saved</th><th className={th}>Status</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={5}><EmptyState title={tab === "drafts" ? "No drafts left" : "Nothing sent yet"} message={tab === "drafts" ? "Every office OPCR was sent to its Dean." : "OPCRs you send to Deans show here."} /></td></tr>
            : list.map((o) => (
              <tr key={o.office}>
                <td className={td}><span className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span><span><span className="block font-semibold">{o.office}</span><span className="text-xs text-slate-500">{o.code}</span></span></span></td>
                <td className={td}>{o.rows.length ? `${o.rows.length} rows` : "No rows yet"}</td>
                <td className={td}>{o.lastSaved}</td>
                <td className={td}><Badge tone={o.stage === "Not started" ? "yellow" : o.stage === "OME draft" ? "gray" : "blue"}>{o.stage === "OME draft" ? "Draft" : o.stage}</Badge></td>
                <td className={`${td} text-right`}>{tab === "drafts" && <Button size="sm" variant="secondary" onClick={() => navigate(`/opcr-entry/${encodeURIComponent(o.office)}`)}>{o.stage === "Not started" ? "Start" : "Continue"}</Button>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>MyPerf made a draft for each office when the OHRM released the OPCR template on June 15, 2026.</Note>
    </>
  );
}

const blank = { section: "Strategic" as Section, group: "1. ADVANCE AND HIGHER EDUCATION", code: "", mfo: "", measure: "", pap: "", target: "", weight: "", accountable: "All faculty" };

export function OpcrEditor() {
  const { office = "" } = useParams();
  const { state, update } = useStore();
  const navigate = useNavigate();
  const loading = useLoading();
  const opcr = state.opcrs.find((o) => o.office === office);
  const [rows, setRows] = useState<OpcrRow[]>(() => structuredClone(opcr?.rows ?? []));
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(blank);
  const [ferr, setFerr] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");

  if (loading) return <LoadingState />;
  if (!opcr) return <Card><ErrorState title="Office not found" message="There is no OPCR draft for this office." action={<Button onClick={() => navigate("/opcr-entry")}>Back to OPCR Entry</Button>} /></Card>;
  const locked = !["Not started", "OME draft"].includes(opcr.stage);
  const total = rows.reduce((a, r) => a + r.weight, 0);
  const sec = (s: Section) => rows.filter((r) => r.section === s).reduce((a, r) => a + r.weight, 0);

  function addRow() {
    const e: Record<string, string> = {};
    if (!form.code.trim()) e.code = "Required."; if (!form.mfo.trim()) e.mfo = "Required."; if (!form.measure.trim()) e.measure = "Required.";
    if (!(Number(form.target) > 0)) e.target = "Targets must be numbers greater than 0.";
    if (!(Number(form.weight) > 0)) e.weight = "Enter a weight greater than 0.";
    setFerr(e);
    if (Object.keys(e).length) return;
    setRows([...rows, { id: `n${Date.now()}`, section: form.section, group: form.section === "Strategic" ? form.group : undefined, code: form.code, mfo: form.mfo, measure: form.measure, pap: form.pap || form.measure, target: Number(form.target), weight: Number(form.weight), accountable: form.accountable }]);
    setForm(blank); setAdding(false);
  }

  function save(stage: "OME draft" | "Dean review") {
    update((d) => { const o = d.opcrs.find((x) => x.office === office)!; o.rows = rows; o.stage = stage; o.lastSaved = "Today"; });
  }

  function trySend() {
    if (rows.length === 0) return setError("Add at least one row.");
    if (total !== 100) return setError(`The weights add up to ${total}%. They must add up to 100%.`);
    if (sec("Strategic") !== 40 || sec("Core") !== 40 || sec("Support") !== 20) return setError(`Section weights are ${sec("Strategic")}% / ${sec("Core")}% / ${sec("Support")}%. They should be 40% / 40% / 20%.`);
    setError(""); setConfirm(true);
  }

  return (
    <>
      <PageHeader back={{ to: "/opcr-entry", label: "OPCR Entry" }} title={`${office} OPCR`} subtitle={`${opcr.code} · July to December 2026`}
        actions={!locked && <>
          <Button variant="secondary" onClick={() => { save("OME draft"); setToast("Draft saved"); }}>Save draft</Button>
          <Button onClick={trySend}>Send to Dean</Button>
        </>} />
      <div className="space-y-4">
        {locked && <Alert kind="info">This OPCR was sent. Status: {opcr.stage}.</Alert>}
        {error && <Alert kind="error">{error}</Alert>}
        {rows.length === 0 ? (
          <Card><EmptyState title="No rows yet" message="Add the major final outputs this office leads, copied from the APCR."
            action={!locked && <div className="flex flex-wrap justify-center gap-2"><Button onClick={() => setAdding(true)}>Add a row</Button><Button variant="secondary" onClick={() => setRows(structuredClone(officeAOpcr).map((r) => ({ ...r, id: `c${r.id}` })))}>Copy rows from the APCR sample</Button></div>} /></Card>
        ) : (
          <>
            <FormTableShell head={<>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500">PAP</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500">% (g)</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500">Accountable</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Action</th>
            </>} foot={<tr><td colSpan={3} className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Total</td><td className={`px-4 py-3 font-bold ${total === 100 ? "text-emerald-700" : "text-red-600"}`}>{total}%</td><td colSpan={2} /></tr>}>
              {toLines(rows).map((l, i) =>
                l.kind === "band" ? <BandRow key={i} label={l.label} weight={l.weight} cols={6} weightCol={3} />
                : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={6} />
                : (
                  <tr key={l.row.id}>
                    <MfoCell code={l.row.code} mfo={l.row.mfo} sub={l.row.measure} />
                    <td className="px-4 py-2.5 text-slate-600">{l.row.pap}</td>
                    <td className="px-4 py-2.5 text-right font-semibold">{l.row.target}</td>
                    <td className="px-4 py-2.5">{l.row.weight}%</td>
                    <td className="px-4 py-2.5 text-slate-600">{l.row.accountable}</td>
                    <td className="px-4 py-2.5 text-right">{!locked && <button type="button" aria-label={`Delete ${l.row.code}`} onClick={() => setRows(rows.filter((r) => r.id !== l.row.id))} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}</td>
                  </tr>
                ))}
            </FormTableShell>
            {!locked && <Button variant="secondary" onClick={() => setAdding(true)}>Add a row</Button>}
          </>
        )}
        <Note>Targets must be numbers. Weights follow the MSUN forms: Strategic 40%, Core 40%, Support 20%.</Note>
      </div>

      <Modal wide open={adding} title="Add a row" subtitle="Copy the MFO from the APCR, then set the office target." onClose={() => setAdding(false)}
        footer={<><Button variant="secondary" onClick={() => setAdding(false)}>Cancel</Button><Button onClick={addRow}>Add row</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Section" required><select className={inputCls} value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value as Section })}><option>Strategic</option><option>Core</option><option>Support</option></select></Field>
          {form.section === "Strategic" ? <Field label="Strategic group"><select className={inputCls} value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })}>
            <option>1. ADVANCE AND HIGHER EDUCATION</option><option>2. RESEARCH, EXTENSION, INNOVATION AND GLOBAL ENGAGEMENT</option><option>3. GOVERNANCE AND ENTERPRISE</option></select></Field> : <div />}
          <Field label="Code" required error={ferr.code}><input className={inputCls} placeholder="G.1" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></Field>
          <Field label="Major final output" required error={ferr.mfo}><input className={inputCls} placeholder="Updated instructional materials" value={form.mfo} onChange={(e) => setForm({ ...form, mfo: e.target.value })} /></Field>
          <Field label="Measure (success indicator)" required error={ferr.measure}><input className={inputCls} placeholder="Syllabi updated" value={form.measure} onChange={(e) => setForm({ ...form, measure: e.target.value })} /></Field>
          <Field label="PAP"><input className={inputCls} placeholder="Syllabus revision" value={form.pap} onChange={(e) => setForm({ ...form, pap: e.target.value })} /></Field>
          <Field label="Office target" required error={ferr.target}><input inputMode="numeric" className={inputCls} value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} /></Field>
          <Field label="Weight %" required error={ferr.weight}><input inputMode="numeric" className={inputCls} value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></Field>
          <Field label="Accountable"><select className={inputCls} value={form.accountable} onChange={(e) => setForm({ ...form, accountable: e.target.value })}><option>All faculty</option><option>All personnel</option><option>Open to faculty</option><option>Not set</option></select></Field>
        </div>
      </Modal>
      <ConfirmDialog open={confirm} title="Send to the Dean?" confirmLabel="Yes, send" cancelLabel="Not yet" message={`${office}'s Dean will review each row and set who is accountable.`}
        onCancel={() => setConfirm(false)} onConfirm={() => { save("Dean review"); setConfirm(false); setToast("Sent to the Dean"); setTimeout(() => navigate("/opcr-entry"), 900); }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
