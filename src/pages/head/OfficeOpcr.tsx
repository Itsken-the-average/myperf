// Dean / Head: the office OPCR. Each task goes to departments (college) or straight to staff (office).
import { useState } from "react";
import { useMe, useStore } from "../../store/Store";
import { confirmOpcr, setDraft } from "../../store/actions";
import { ConfirmBar, LockedNotice } from "../../components/ConfirmBar";
import { sameSet } from "../../lib/format";
import { Pill } from "../../components/ui";
import { deptByCode, officeByCode, opcrTasksOf, peopleOf } from "../../store/selectors";
import { SECTIONS } from "../../data/types";
import { fmtDate } from "../../lib/format";
import { opcrGrid, opcrFile } from "../../lib/forms";
import { downloadXlsx } from "../../lib/sheet";
import { Cols, Empty, PageHeader, TableWrap, td, th } from "../../components/ui";
import { PrintMenu, ViewSwitch } from "../../components/FormTools";
import { MultiPicker } from "../../components/MultiPicker";
import { SheetView } from "../../components/SheetView";

export default function OfficeOpcr() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [view, setView] = useState<"form" | "excel">("form");
  const office = officeByCode(state, me.office)!;
  const college = office.kind === "college";
  const tasks = opcrTasksOf(state, office.code);
  const locked = state.locks[`opcr|${office.code}`];
  const pick = (t: { id: string; assignees: string[] }) => state.drafts[`opcr|${t.id}`] ?? t.assignees;
  const changes = tasks.filter((t) => !sameSet(pick(t), t.assignees)).length;
  const options = college
    ? state.depts.filter((d) => d.office === office.code).map((d) => ({ value: d.code, label: d.code, sub: `Chairperson: ${state.users.find((u) => u.id === d.chairId)?.name}` }))
    : peopleOf(state, office.code).map((u) => ({ value: u.id, label: u.name, sub: `${u.position} · ${state.ipcrTasks.filter((t) => t.ownerId === u.id).length} tasks so far` }));
  const sentLine = (ids: string[]) => ids.length === 0 ? "" : college
    ? `Sent to ${ids.map((d) => state.users.find((u) => u.id === deptByCode(state, d)?.chairId)?.name).join(", ")}`
    : `In ${ids.map((id) => state.users.find((u) => u.id === id)?.name.split(" ")[0] + "'s").join(", ")} IPCR`;

  return (
    <>
      <PageHeader title="Office OPCR" sub={`${office.name} · 1st Half 2027 (January to June)`}
        right={<><ViewSwitch view={view} onChange={setView} /><PrintMenu form="OPCR" onExcel={() => downloadXlsx(opcrFile(state, office.code), opcrGrid(state, office.code, false))} /></>} />
      {locked && <LockedNotice at={locked} />}
      {tasks.length === 0 ? <Empty title="No OPCR tasks yet" text="Tasks appear here when the OME picks your office for an APCR task." /> :
        view === "excel" ? <SheetView grid={opcrGrid(state, office.code, false)} /> : (
          <div className="flex flex-col gap-6">
            {SECTIONS.map((sec) => {
              const rows = tasks.filter((t) => t.section === sec.key);
              if (!rows.length) return null;
              return (
                <div key={sec.key}>
                  <h2 className="mb-2 text-[15px] font-bold">{sec.label} · {sec.weight}%</h2>
                  <TableWrap className="overflow-visible">
                    <table className="w-full min-w-[860px] table-fixed">
                      <Cols w={[32, 20, 9, 13, 26]} />
                      <thead><tr><th className={th}>OPCR task</th><th className={th}>Measure</th><th className={`${th} text-center`}>Target</th><th className={th}>Deadline</th><th className={th}>{college ? "Department (Chairperson)" : "Staff member"}</th></tr></thead>
                      <tbody>
                        {rows.map((t) => (
                          <tr key={t.id}>
                            <td className={`${td} font-semibold`}>{t.task}</td>
                            <td className={td}>{t.measure}</td>
                            <td className={`${td} text-center font-bold`}>{t.target}</td>
                            <td className={`${td} whitespace-nowrap`}>{fmtDate(t.deadline + "T00:00:00")}</td>
                            <td className={td}>
                              <MultiPicker options={options} value={pick(t)} width="100%" allLabel={college ? "All departments" : "All staff"} disabled={!!locked}
                                searchPlaceholder={college ? "Search department" : "Search staff"}
                                onChange={(v) => update((d) => setDraft(d, `opcr|${t.id}`, v))} />
                              {!locked && !sameSet(pick(t), t.assignees) && <div className="mt-1 text-xs font-semibold text-brand-700">● Not sent yet</div>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </TableWrap>
                </div>
              );
            })}
          </div>
        )}
      {!locked && tasks.length > 0 && view === "form" && (
        <ConfirmBar total={tasks.length} assigned={tasks.filter((t) => pick(t).length > 0).length} changes={changes}
          sendTo={college ? "the department Chairpersons you picked" : "the staff you picked"}
          onConfirm={() => { update((d) => confirmOpcr(d, office.code, me.id)); toast("OPCR assignments confirmed. Sent to the OME for review."); }} />
      )}
    </>
  );
}
