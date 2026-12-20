// Appeals for the reviewer: Dean / Head (IPCR appeals) and OVCAA (OPCR appeals).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Scale } from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import { decideAppeal } from "../../store/actions";
import { ipcrTasksOf, ipcrTotal, nameOf, opcrTasksOf, opcrTotal, userById } from "../../store/selectors";
import { addDays, fmtDate, fmtDateTime } from "../../lib/format";
import { adjectival, avgOf, f2 } from "../../lib/rating";
import type { Appeal } from "../../data/types";
import { Button, Card, Chips, Empty, FileChip, PageHeader, Pill, SearchBox, Tabs, TableWrap, td, th } from "../../components/ui";
import { appealLabel, appealTone } from "../ohrm/AppealsLog";

export default function Appeals() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const nav = useNavigate();
  const isOvc = me.role === "ovcaa";
  const [tab, setTab] = useState<"in" | "mine">("in");
  const [f, setF] = useState<"all" | "New" | "Reviewing" | "Done">("all");
  const [q, setQ] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});

  const incoming = state.appeals.filter((a) => a.sentTo === me.id);
  const mine = state.appeals.filter((a) => a.form === "OPCR" && a.filedBy === me.id);
  const base = tab === "in" ? incoming : mine;
  const done = (a: Appeal) => !!a.decidedAt || a.status === "Kept";
  const shown = base.filter((a) => (f === "all" || (f === "Done" ? done(a) : a.status === f && !done(a)))
    && (nameOf(state, a.filedBy) + " " + a.office).toLowerCase().includes(q.toLowerCase()));
  const [selId, setSelId] = useState<string | undefined>();
  const sel = shown.find((a) => a.id === selId) ?? shown[0];

  const ratingOf = (a: Appeal) => a.form === "IPCR" ? ipcrTotal(state, a.filedBy).total : opcrTotal(opcrTasksOf(state, a.office)).total;
  const taskName = (a: Appeal, id: string) => {
    const t = a.form === "IPCR" ? ipcrTasksOf(state, a.filedBy).find((x) => x.id === id) : opcrTasksOf(state, a.office).find((x) => x.id === id);
    return t ? `${t.task} (A = ${f2(avgOf(t.grade))})` : id;
  };
  const decide = (a: Appeal, status: "Kept" | "Re-graded") => {
    const text = (reply[a.id] ?? "").trim();
    if (!text) { toast("Write a reply first."); return; }
    update((d) => { decideAppeal(d, a.id, status, text); if (status === "Kept") return; const x = d.appeals.find((y) => y.id === a.id); if (x) x.status = "Re-graded"; });
    if (status === "Kept") { toast("Decision sent. The rating stays."); return; }
    toast("The form is open again. Change the grades, then submit.");
    nav(a.form === "IPCR" ? `/${me.role}/grade?who=${a.filedBy}` : `/${me.role}/grade?office=${a.office}`);
  };

  return (
    <>
      <PageHeader title="Appeals" sub={isOvc ? "OPCR appeals from Deans and Heads of Office" : `IPCR appeals from your employees · ${me.office}`} />
      {!isOvc && <Tabs value={tab} onChange={(v) => { setTab(v); setSelId(undefined); }} items={[{ key: "in", label: `IPCR appeals (${incoming.length})` }, { key: "mine", label: `My OPCR appeal (${mine.length})` }]} />}
      {base.length === 0 ? <Empty icon={<Scale className="h-8 w-8" />} title={tab === "mine" ? "You have not appealed your office OPCR" : "No appeals"} /> : (
        <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <Chips value={f} onChange={setF} items={[{ key: "all", label: "All" }, { key: "New", label: "New" }, { key: "Reviewing", label: "Reviewing" }, { key: "Done", label: "Done" }]} />
              <SearchBox value={q} onChange={setQ} placeholder="Search name" className="w-56" />
            </div>
            <TableWrap>
              <table className="w-full min-w-[560px]">
                <thead><tr><th className={th}>{tab === "mine" || isOvc ? "Office" : "Employee"}</th><th className={th}>Rating</th><th className={th}>Tasks</th><th className={th}>Filed on</th><th className={th}>Status</th></tr></thead>
                <tbody>
                  {shown.map((a) => (
                    <tr key={a.id} onClick={() => setSelId(a.id)} className={`cursor-pointer ${sel?.id === a.id ? "bg-brand-50" : "hover:bg-slate-50"}`}>
                      <td className={td}><b>{a.form === "IPCR" ? nameOf(state, a.filedBy) : a.office}</b><div className="text-xs text-slate-500">{a.form === "IPCR" ? `${userById(state, a.filedBy)?.position} · ${userById(state, a.filedBy)?.dept ?? a.office}` : `${userById(state, a.filedBy)?.last} · ${a.no}`}</div></td>
                      <td className={td}>{f2(ratingOf(a))}</td>
                      <td className={td}>{a.taskIds.length} task{a.taskIds.length > 1 ? "s" : ""}</td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDateTime(a.filedAt)}</td>
                      <td className={td}><Pill tone={appealTone(a)}>{appealLabel(a)}</Pill></td>
                    </tr>
                  ))}
                  {shown.length === 0 && <tr><td colSpan={5} className={`${td} text-center text-slate-500`}>No appeals match.</td></tr>}
                </tbody>
              </table>
            </TableWrap>
          </div>
          {sel && (
            <Card className="flex h-fit flex-col gap-3.5">
              <div className="flex justify-between gap-2">
                <div><h2 className="text-[17px] font-bold">{sel.form === "IPCR" ? nameOf(state, sel.filedBy) : `${sel.office} · Office OPCR`}</h2><p className="text-xs text-slate-500">{sel.no} · {sel.form} 1st Half 2027</p></div>
                <Pill tone={appealTone(sel)}>{appealLabel(sel)}</Pill>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-[13px] leading-relaxed">
                <div><b>Rating:</b> {f2(ratingOf(sel))} · {adjectival(ratingOf(sel))}</div>
                <div><b>Task{sel.taskIds.length > 1 ? "s" : ""} appealed:</b> {sel.taskIds.map((id) => taskName(sel, id)).join("; ")}</div>
              </div>
              <div><div className="mb-1 text-[13px] font-bold">Reason</div><p className="text-[13px] leading-relaxed">{sel.reason}</p></div>
              {sel.files.length > 0 && <div><div className="mb-1 text-[13px] font-bold">Files</div><div className="flex flex-wrap gap-2">{sel.files.map((x) => <FileChip key={x.id} file={x} />)}</div></div>}
              <div className="text-xs text-slate-500">Filed {fmtDateTime(sel.filedAt)} · Decide by {fmtDate(addDays(sel.filedAt, 30))}</div>
              {tab === "in" && !done(sel) && sel.status !== "Re-graded" ? (
                <>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-bold">Your reply</span>
                    <textarea rows={3} value={reply[sel.id] ?? ""} onChange={(e) => setReply((r) => ({ ...r, [sel.id]: e.target.value }))}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500" />
                  </label>
                  <div className="flex justify-end gap-2">
                    <Button onClick={() => decide(sel, "Kept")}>Keep rating</Button>
                    <Button variant="primary" onClick={() => decide(sel, "Re-graded")}>Re-grade {sel.form}</Button>
                  </div>
                </>
              ) : sel.reply ? (
                <div><div className="mb-1 text-[13px] font-bold">Reply from {nameOf(state, sel.sentTo)}</div><p className="text-[13px]">{sel.reply}</p></div>
              ) : <p className="text-[13px] text-slate-500">Waiting for {nameOf(state, sel.sentTo)}.</p>}
            </Card>
          )}
        </div>
      )}
    </>
  );
}
