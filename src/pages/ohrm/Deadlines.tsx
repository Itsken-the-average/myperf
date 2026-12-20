// OHRM sets each deadline. "Save deadline" sits beside the Reminder; saving notifies every user.
import { useState } from "react";
import { Check } from "lucide-react";
import { useStore } from "../../store/Store";
import { saveDeadline } from "../../store/actions";
import { fmtDate } from "../../lib/format";
import { Button, Card, CardTitle, PageHeader, TableWrap, Toggle, td, th, Cols } from "../../components/ui";

type Key = "ipcr" | "opcr" | "ratings";
const ROWS: { key: Key; label: string; who: string }[] = [
  { key: "ipcr", label: "Final IPCR submission", who: "Each employee" },
  { key: "opcr", label: "Final OPCR submission", who: "Each Dean / Head of Office" },
  { key: "ratings", label: "Final ratings", who: "Each Dean / Head of Office" },
];

export default function Deadlines() {
  const { state, update, toast } = useStore();
  const dl = state.deadlines;
  const [draft, setDraft] = useState<Record<Key, { date: string; rem: number }>>({
    ipcr: { date: dl.ipcr, rem: dl.ipcrRem }, opcr: { date: dl.opcr, rem: dl.opcrRem }, ratings: { date: dl.ratings, rem: dl.ratingsRem },
  });
  const saved = (k: Key) => draft[k].date === dl[k] && draft[k].rem === dl[`${k}Rem` as "ipcrRem"];
  const save = (k: Key, label: string) => {
    const text = fmtDate(draft[k].date + "T00:00:00");
    update((d) => saveDeadline(d, k, draft[k].date, draft[k].rem, text));
    toast(`${label} deadline saved (${text}). All users were notified.`);
  };
  const setRule = (k: "lockAfter" | "reminders" | "lateWithReason", v: boolean) => update((d) => { d.deadlines[k] = v; });

  return (
    <>
      <PageHeader title="Deadlines" sub="Set when the final IPCRs and OPCRs (with evidence) and the Heads’ final ratings are due." />
      <div className="mb-5 flex items-center gap-3">
        <span className="text-[13px] font-semibold">Rating period</span>
        <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
          {(["1st", "2nd"] as const).map((p) => (
            <button key={p} type="button" aria-pressed={dl.period === p} onClick={() => update((d) => { d.deadlines.period = p; })}
              className={`h-9 rounded-md px-3 text-[13px] font-semibold ${dl.period === p ? "bg-brand-600 text-white" : "text-slate-700"}`}>
              {p === "1st" ? "1st Half 2027 (Jan to Jun)" : "2nd Half 2027 (Jul to Dec)"}
            </button>
          ))}
        </div>
      </div>
      <h2 className="mb-2 text-[15px] font-bold">Submission deadlines</h2>
      <TableWrap className="mb-6">
        <table className="w-full min-w-[720px] table-fixed">
          <Cols w={[24, 24, 20, 32]} />
          <thead><tr><th className={th}>Submission</th><th className={th}>Who submits</th><th className={th}>Deadline</th><th className={th}>Reminder</th></tr></thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.key}>
                <td className={`${td} font-semibold`}>{r.label}</td>
                <td className={td}>{r.who}</td>
                <td className={td}>
                  <input type="date" value={draft[r.key].date} aria-label={`${r.label} deadline`}
                    onChange={(e) => setDraft((x) => ({ ...x, [r.key]: { ...x[r.key], date: e.target.value } }))}
                    className="h-10 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-500" />
                </td>
                <td className={td}>
                  <div className="flex items-center gap-2">
                    <select value={draft[r.key].rem} aria-label={`${r.label} reminder`}
                    onChange={(e) => setDraft((x) => ({ ...x, [r.key]: { ...x[r.key], rem: Number(e.target.value) } }))}
                    className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
                    {[1, 3, 5, 7, 14].map((n) => <option key={n} value={n}>{n} day{n > 1 ? "s" : ""} before</option>)}
                    </select>
                    {saved(r.key)
                      ? <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-emerald-700"><Check className="h-4 w-4" /> Saved</span>
                      : <Button size="sm" variant="primary" disabled={!draft[r.key].date} onClick={() => save(r.key, r.label)}>Save deadline</Button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
      <Card>
        <CardTitle>Rules</CardTitle>
        <div className="flex flex-wrap gap-8">
          <Toggle on={dl.lockAfter} onChange={(v) => setRule("lockAfter", v)} label="Lock forms after the deadline" />
          <Toggle on={dl.reminders} onChange={(v) => setRule("reminders", v)} label="Email and in-app reminders" />
          <Toggle on={dl.lateWithReason} onChange={(v) => setRule("lateWithReason", v)} label="Allow late submission with a reason" />
        </div>
      </Card>
    </>
  );
}
