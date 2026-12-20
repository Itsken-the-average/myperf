import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { useStore } from "../../store/Store";
import { ipcrFormOf, ipcrTotal, opcrFormOf, opcrTasksOf, opcrTotal, userById } from "../../store/selectors";
import { adjectival, f2 } from "../../lib/rating";
import { Card, CardTitle, PageHeader, Pill, SearchBox, Select, TableWrap, td, th } from "../../components/ui";
import { PrintMenu } from "../../components/FormTools";
import { IpcrViewModal } from "../../components/IpcrViewModal";
import { OpcrViewModal } from "../../components/OpcrViewModal";
import { downloadTable } from "../../lib/sheet";

const LEVELS = ["Outstanding", "Very Satisfactory", "Satisfactory", "Unsatisfactory", "Poor"];

export default function Reports() {
  const { state, toast } = useStore();
  const [office, setOffice] = useState("all");
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [view, setView] = useState<string | null>(null);
  const [viewOffice, setViewOffice] = useState<string | null>(null);

  const rated = useMemo(() => state.ipcrForms.filter((f) => f.status === "graded").map((f) => {
    const u = userById(state, f.ownerId)!;
    const o = state.offices.find((x) => x.code === u.office);
    return { u, total: ipcrTotal(state, u.id).total, teaching: o?.kind === "college" };
  }).sort((a, b) => b.total - a.total), [state]);

  const shown = rated.filter((r) => (office === "all" || r.u.office === office) && (type === "all" || (type === "teaching") === r.teaching)
    && r.u.name.toLowerCase().includes(q.toLowerCase()));
  const avg = shown.length ? shown.reduce((a, r) => a + r.total, 0) / shown.length : 0;
  const offices = state.offices.map((o) => ({ o, f: opcrFormOf(state, o.code), t: opcrTotal(opcrTasksOf(state, o.code)).total }))
    .sort((a, b) => (b.f.status === "graded" ? b.t : -1) - (a.f.status === "graded" ? a.t : -1));

  const excel = async () => {
    await downloadTable("MyPerf top performers 2027.xlsx", "Top performers", ["Rank", "Employee", "Position", "Office", "Rating", "Adjectival rating"],
      shown.map((r, i) => [i + 1, r.u.name, r.u.position, r.u.office ?? "", Number(r.total.toFixed(2)), adjectival(r.total)]));
    toast("Report downloaded.");
  };

  const rank = (n: number) => (
    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-[13px] font-bold ${n <= 3 ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300"}`}>{n}</span>
  );

  return (
    <>
      <PageHeader title="Reports" sub="Final ratings · 1st Half 2027 (January to June)" right={<PrintMenu form="report" onExcel={excel} />} />
      <div className="no-print mb-5 flex flex-wrap items-end gap-3">
        <Select label="Rating period" value="1st" onChange={() => {}} className="w-56" options={[{ value: "1st", label: "1st Half 2027 (Jan to Jun)" }]} />
        <Select label="Office" value={office} onChange={setOffice} className="w-44" options={[{ value: "all", label: "All offices" }, ...state.offices.map((o) => ({ value: o.code, label: o.code }))]} />
        <Select label="Employee type" value={type} onChange={setType} className="w-48" options={[{ value: "all", label: "All employees" }, { value: "teaching", label: "Teaching" }, { value: "non", label: "Non-teaching" }]} />
        <SearchBox value={q} onChange={setQ} placeholder="Search name" className="w-56" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0">
          <h2 className="mb-2 text-[15px] font-bold">Top performers (IPCR) <span className="text-xs font-normal text-slate-500">· click a row to open the IPCR</span></h2>
          <TableWrap>
            <table className="w-full min-w-[560px]">
              <thead><tr><th className={th}>Rank</th><th className={th}>Employee</th><th className={th}>Office</th><th className={th}>Rating</th><th className={th}>Adjectival rating</th><th className={th}>IPCR</th></tr></thead>
              <tbody>
                {shown.map((r, i) => (
                  <tr key={r.u.id} onClick={() => setView(r.u.id)} className="cursor-pointer hover:bg-brand-50">
                    <td className={td}>{rank(i + 1)}</td>
                    <td className={td}><div className="font-semibold">{r.u.name}</div><div className="text-xs text-slate-500">{r.u.position}{r.u.dept ? ` · ${r.u.dept}` : ""}</div></td>
                    <td className={`${td} font-bold`}>{r.u.office}</td>
                    <td className={`${td} font-bold`}>{f2(r.total)}</td>
                    <td className={td}><Pill tone={r.total >= 5 ? "dark" : r.total >= 4 ? "blue" : r.total >= 3 ? "gray" : "red"}>{adjectival(r.total)}</Pill></td>
                    <td className={td}><button type="button" aria-label={`View IPCR of ${r.u.name}`} onClick={(e) => { e.stopPropagation(); setView(r.u.id); }} className="rounded-md border border-slate-300 p-1.5 hover:bg-slate-50"><Eye className="h-4 w-4" /></button></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-slate-500`}>No graded IPCRs yet.</td></tr>}
              </tbody>
            </table>
          </TableWrap>
        </div>
        <div className="flex flex-col gap-5">
          <Card>
            <CardTitle sub={`${shown.length} IPCRs rated · average ${f2(avg)}`}>Rating breakdown</CardTitle>
            {LEVELS.map((l) => {
              const n = shown.filter((r) => adjectival(r.total) === l).length;
              return (
                <div key={l} className="grid grid-cols-[130px_1fr_24px] items-center gap-3 py-1.5 text-[13px]">
                  <span>{l}</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-brand-600" style={{ width: `${shown.length ? (n * 100) / shown.length : 0}%` }} /></div>
                  <b className="text-right">{n}</b>
                </div>
              );
            })}
          </Card>
          <Card>
            <CardTitle sub="Final OPCR ratings from the OVCAA · click to open">Top offices (OPCR)</CardTitle>
            <table className="w-full">
              <thead><tr><th className={th}>Rank</th><th className={th}>Office</th><th className={th}>Rating</th><th className={th}>Adjectival</th></tr></thead>
              <tbody>
                {offices.map((x, i) => (
                  <tr key={x.o.code} onClick={() => setViewOffice(x.o.code)} className="cursor-pointer hover:bg-brand-50">
                    <td className={td}>{x.f.status === "graded" ? rank(i + 1) : "—"}</td>
                    <td className={td}><b>{x.o.code}</b><div className="text-xs text-slate-500">{userById(state, x.o.headId)?.last}</div></td>
                    <td className={`${td} font-bold`}>{x.f.status === "graded" ? f2(x.t) : "—"}</td>
                    <td className={`${td} whitespace-nowrap`}>{x.f.status === "graded" ? adjectival(x.t) : <span className="text-slate-500">Not graded yet</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
      <IpcrViewModal ownerId={view} onClose={() => setView(null)} />
      <OpcrViewModal office={viewOffice} onClose={() => setViewOffice(null)} />
    </>
  );
}
