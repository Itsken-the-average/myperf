// Assign APCR: after the APCR is approved, the OME Director assigns each task to the
// divisions (college Deans and Heads of Office). The task shows up right away in that office's OPCR.
import { useState } from "react";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { SheetView } from "../../components/SheetView";
import { apcrGrid, APCR_FILE } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { userById } from "../../store/selectors";
import { Link } from "react-router-dom";
import { useStore } from "../../store/Store";
import { confirmApcr, setDraft } from "../../store/actions";
import { useMe } from "../../store/Store";
import { ConfirmBar, LockedNotice } from "../../components/ConfirmBar";
import { sameSet } from "../../lib/format";
import { Cols, Chips, Empty, PageHeader, Pill, SearchBox, TableWrap, td, th } from "../../components/ui";
import { MultiPicker } from "../../components/MultiPicker";

export default function AssignApcr() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"all" | "none" | "sent">("all");
  const [view, setView] = useState<"form" | "excel">("form");
  if (state.apcr.status !== "approved") {
    return (
      <>
        <PageHeader title="Assign APCR" />
        <Empty title="The APCR is not confirmed yet" text="Finish the APCR in Create APCR and press Confirm APCR. Then you can assign it here." action={<Link to="/ome/apcr" className="text-sm font-semibold text-brand-600 underline">Go to Create APCR</Link>} />
      </>
    );
  }
  const tasks = state.apcr.tasks;
  const locked = state.locks.apcr;
  const pick = (t: { id: string; divisions: string[] }) => state.drafts[`apcr|${t.id}`] ?? t.divisions;
  const changes = tasks.filter((t) => !sameSet(pick(t), t.divisions)).length;
  const options = state.offices.map((o) => ({ value: o.code, label: o.code, sub: `${o.kind === "college" ? "Dean" : "Head"} ${userById(state, o.headId)?.last ?? ""} · ${o.name}` }));
  const shown = tasks.filter((t) => t.mfo.toLowerCase().includes(q.toLowerCase()) && (f === "all" || (f === "none" ? pick(t).length === 0 : pick(t).length > 0)));
  return (
    <>
      <PageHeader title="Assign APCR" sub="Assign each APCR task to the Deans and Heads of Office accountable for it. The task shows up in their office OPCR right away."
        right={<><ViewSwitch view={view} onChange={setView} /><PrintMenu form="APCR" onExcel={() => downloadXlsx(APCR_FILE, apcrGrid(state))} /></>} />
      {locked && <LockedNotice at={locked} />}
      {view === "excel" ? <SheetView grid={apcrGrid(state)} /> : <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBox value={q} onChange={setQ} placeholder="Search tasks" className="w-72" />
        <Chips value={f} onChange={setF} items={[
          { key: "all", label: `All (${tasks.length})` },
          { key: "none", label: `Not assigned (${tasks.filter((t) => pick(t).length === 0).length})` },
          { key: "sent", label: `Assigned (${tasks.filter((t) => pick(t).length > 0).length})` },
        ]} />
      </div>
      <TableWrap className="overflow-visible">
        <table className="w-full min-w-[860px] table-fixed">
          <Cols w={[38, 24, 10, 28]} />
          <thead><tr><th className={th}>APCR task</th><th className={th}>Measure</th><th className={`${th} text-center`}>Target</th><th className={th}>Department</th></tr></thead>
          <tbody>
            {shown.map((t) => (
              <tr key={t.id}>
                <td className={`${td} font-semibold`}>{t.mfo || <span className="text-slate-400">Untitled task</span>}</td>
                <td className={td}>{t.measure}</td>
                <td className={`${td} text-center font-bold`}>{t.target}</td>
                <td className={td}>
                  <MultiPicker options={options} value={pick(t)} placeholder="Department" summary={(n) => `${n} department${n > 1 ? "s" : ""}`}
                    allLabel="All departments" searchPlaceholder="Search department" width="100%" disabled={!!locked}
                    onChange={(v) => update((d) => setDraft(d, `apcr|${t.id}`, v))} />
                  {!locked && !sameSet(pick(t), t.divisions) && <div className="mt-1 text-xs font-semibold text-brand-700">● Not sent yet</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
      {!locked && <ConfirmBar total={tasks.length} assigned={tasks.filter((t) => pick(t).length > 0).length} changes={changes} sendTo="the Deans and Heads of Office you picked"
        onConfirm={() => { update((d) => confirmApcr(d, me.id)); toast("APCR assignments confirmed. They are now final."); }} />}
      </>}
    </>
  );
}
