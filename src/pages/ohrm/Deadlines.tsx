// Deadlines: set the OPCR lock date, then post the IPCR deadline (SPMS calendar suggestions).
import { useState } from "react";
import { CalendarDays, Lock } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Badge, Button, Card, ConfirmDialog, Field, LoadingState, PageHeader, Tabs, Toast, inputCls } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

const spms: [string, string][] = [
  ["OPCR for review to PMT", "October 31"], ["PMT review report to the Chancellor", "November 15"], ["Chancellor approval of OPCR", "December 15"],
  ["IPCR submission to Department Head", "January 5 and July 5"], ["IPCR submission to HRMO", "January 10 and July 10"], ["OPCR validation to PMT", "January 15 and July 15"],
  ["Faculty (teaching) to PMT", "January 25 and July 25"], ["Non-teaching to PMT", "January 30 and July 30"], ["IPCR submission by heads", "January 31 and July 31"],
  ["Annual performance review", "December 15"], ["Top performers list to OC/HRMO", "March 15"],
];

const pretty = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default function Deadlines() {
  const { state, update } = useStore();
  const loading = useLoading();
  const d = state.deadlines;
  const [tab, setTab] = useState<"set" | "spms">("set");
  const [lock, setLock] = useState("");
  const [sem, setSem] = useState(d.ipcrSemester);
  const [ipcr, setIpcr] = useState("2027-01-10");
  const [err, setErr] = useState<{ lock?: string; ipcr?: string }>({});
  const [confirm, setConfirm] = useState<"" | "opcr" | "ipcr">("");
  const [toast, setToast] = useState("");
  const weekend = ipcr && [0, 6].includes(new Date(ipcr + "T00:00:00").getDay());

  return (
    <>
      <PageHeader title="Deadlines" subtitle="Set the OPCR and IPCR deadlines. SPMS calendar dates are shown as suggestions you can edit." />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} tabs={[{ key: "set", label: "Set deadlines", count: 2 }, { key: "spms", label: "SPMS calendar", count: spms.length }]} /></div>
      {loading ? <LoadingState /> : tab === "spms" ? (
        <Card pad={false}>
          <ul className="divide-y divide-slate-100">{spms.map(([a, b]) => <li key={a} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm"><span className="text-slate-700">{a}</span><span className="font-semibold text-slate-900">{b}</span></li>)}</ul>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Lock className="h-4 w-4" /></span>
                <div className="flex-1"><p className="font-semibold text-slate-900">OPCR deadline</p><p className="text-xs text-slate-500">The OPCR locks after this date. The OME is notified.</p></div>
                <Badge tone="blue">Step 1</Badge>
              </div>
              {d.opcrLock ? <div className="mt-4"><Alert kind="success">OPCR lock date set: {pretty(d.opcrLock)}</Alert></div> : (
                <div className="mt-4 space-y-3">
                  <Field label="Lock date" required error={err.lock} hint="After this date, nobody can change the OPCR directly."><input type="date" className={inputCls} value={lock} onChange={(e) => setLock(e.target.value)} /></Field>
                  <Button onClick={() => { if (!lock) return setErr({ lock: "Select a date." }); setErr({}); setConfirm("opcr"); }}>Set OPCR deadline</Button>
                </div>
              )}
            </Card>
            <Card>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><CalendarDays className="h-4 w-4" /></span>
                <div className="flex-1"><p className="font-semibold text-slate-900">IPCR deadline</p><p className="text-xs text-slate-500">Posted once per semester. Employees submit before it.</p></div>
                <Badge tone="blue">Step 2</Badge>
              </div>
              {d.ipcrPosted ? <div className="mt-4"><Alert kind="success">IPCR deadline posted: {d.ipcrSemester} · {d.ipcrDate}</Alert></div> : (
                <div className="mt-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Semester"><select disabled={!d.opcrLock} className={inputCls} value={sem} onChange={(e) => setSem(e.target.value)}><option>First semester</option><option>Second semester</option></select></Field>
                    <Field label="Deadline date" error={err.ipcr} hint="SPMS suggests January 10, 2027"><input type="date" disabled={!d.opcrLock} className={inputCls} value={ipcr} onChange={(e) => setIpcr(e.target.value)} /></Field>
                  </div>
                  {weekend && d.opcrLock && <Alert kind="info">This date falls on a weekend. Consider the next working day.</Alert>}
                  {!d.opcrLock && <p className="text-xs text-slate-500">Set the OPCR deadline first. Then post the IPCR deadline.</p>}
                  <Button disabled={!d.opcrLock} onClick={() => { if (!ipcr) return setErr({ ipcr: "Select a date." }); setErr({}); setConfirm("ipcr"); }}>Post deadline</Button>
                </div>
              )}
            </Card>
          </div>
          <Card pad={false}>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"><h2 className="font-semibold text-slate-900">Deadlines this semester</h2><span className="text-xs text-slate-500">First semester, SY 2026–2027</span></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-y border-slate-200 text-xs text-slate-500"><tr><th className="px-4 py-3">Deadline</th><th className="px-4 py-3">Applies to</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                <tr><td className="px-4 py-3 font-semibold">OPCR deadline</td><td className="px-4 py-3">All offices</td><td className="px-4 py-3">{d.opcrLock ? pretty(d.opcrLock) : "Not set yet"}</td><td className="px-4 py-3">—</td><td className="px-4 py-3"><Badge tone={d.opcrLock ? "green" : "yellow"}>{d.opcrLock ? "Set" : "Not set"}</Badge></td></tr>
                <tr><td className="px-4 py-3 font-semibold">IPCR deadline</td><td className="px-4 py-3">{d.ipcrSemester}</td><td className="px-4 py-3">{d.ipcrDate ?? "Not set yet"}</td><td className="px-4 py-3 text-brand-600">SPMS suggests Jan 10, 2027</td><td className="px-4 py-3"><Badge tone={d.ipcrPosted ? "green" : "yellow"}>{d.ipcrPosted ? "Posted" : "Not posted"}</Badge></td></tr>
              </tbody>
            </table></div>
          </Card>
        </div>
      )}
      <ConfirmDialog open={confirm === "opcr"} title="Set the OPCR deadline?" confirmLabel="Yes, set it" cancelLabel="Cancel" message={lock ? `The OPCR locks after ${pretty(lock)}. The OME will be notified.` : ""}
        onCancel={() => setConfirm("")} onConfirm={() => { update((s) => { s.deadlines.opcrLock = lock; pushNotice(s, "OME", "The OHRM set the OPCR deadline", `OPCRs lock after ${pretty(lock)}`, "calendar"); }); setConfirm(""); setToast("OPCR deadline set"); }} />
      <ConfirmDialog open={confirm === "ipcr"} title="Post the IPCR deadline?" confirmLabel="Yes, post it" cancelLabel="Cancel" message={ipcr ? `Employees will be told to submit by ${pretty(ipcr)}.` : ""}
        onCancel={() => setConfirm("")} onConfirm={() => { update((s) => { s.deadlines.ipcrSemester = sem; s.deadlines.ipcrDate = pretty(ipcr); s.deadlines.ipcrPosted = true; pushNotice(s, "Faculty", "IPCR deadline posted", `Submit by ${pretty(ipcr)}`, "calendar"); pushNotice(s, "Dean", "IPCR deadline posted", `Faculty submit by ${pretty(ipcr)}`, "calendar"); }); setConfirm(""); setToast("IPCR deadline posted"); }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
