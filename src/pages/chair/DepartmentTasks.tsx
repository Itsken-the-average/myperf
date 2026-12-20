// Chairperson: tasks the Dean sent to the department. Pick the faculty for each one.
import { ListChecks } from "lucide-react";
import { useMe, useStore } from "../../store/Store";
import { confirmChair, setDraft } from "../../store/actions";
import { ConfirmBar, LockedNotice } from "../../components/ConfirmBar";
import { sameSet } from "../../lib/format";
import { deptByCode, nameOf, officeByCode } from "../../store/selectors";
import { fmtDate } from "../../lib/format";
import { Cols, Empty, PageHeader, TableWrap, td, th } from "../../components/ui";
import { MultiPicker } from "../../components/MultiPicker";

export default function DepartmentTasks() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const dept = deptByCode(state, me.dept)!;
  const office = officeByCode(state, dept.office)!;
  const tasks = state.opcrTasks.filter((t) => t.office === dept.office && t.assignees.includes(dept.code));
  const faculty = state.users.filter((u) => u.dept === dept.code && u.role === "employee");
  const locked = state.locks[`chair|${dept.code}`];
  const saved = (id: string) => state.chairAssign[`${id}|${dept.code}`] ?? [];
  const pick = (id: string) => state.drafts[`chair|${id}|${dept.code}`] ?? saved(id);
  const changes = tasks.filter((t) => !sameSet(pick(t.id), saved(t.id))).length;
  const options = faculty.map((u) => ({ value: u.id, label: u.name, sub: `${u.position} · ${dept.code} · ${state.ipcrTasks.filter((t) => t.ownerId === u.id).length} tasks so far` }));

  return (
    <>
      <PageHeader title="Department tasks" sub={`${dept.code} · tasks sent by Dean ${nameOf(state, office.headId)} · 1st Half 2027`}
/>
      {locked && <LockedNotice at={locked} />}
      {tasks.length === 0 ? <Empty icon={<ListChecks className="h-8 w-8" />} title="No tasks from the Dean yet" /> : (
        <TableWrap className="overflow-visible">
          <table className="w-full min-w-[880px] table-fixed">
            <Cols w={[32, 20, 9, 13, 26]} />
            <thead><tr><th className={th}>Task from the Dean</th><th className={th}>Measure</th><th className={`${th} text-center`}>Target</th><th className={th}>Deadline</th><th className={th}>Faculty member</th></tr></thead>
            <tbody>
              {tasks.map((t) => {
                const picked = pick(t.id);
                const sent = sameSet(picked, saved(t.id));
                return (
                  <tr key={t.id}>
                    <td className={`${td} font-semibold`}>{t.task}</td>
                    <td className={td}>{t.measure}</td>
                    <td className={`${td} text-center font-bold`}>{t.target}</td>
                    <td className={`${td} whitespace-nowrap`}>{fmtDate(t.deadline + "T00:00:00")}</td>
                    <td className={td}>
                      <MultiPicker options={options} value={picked} width="100%" allLabel="All faculty" searchPlaceholder="Search faculty" disabled={!!locked}
                        onChange={(v) => update((d) => setDraft(d, `chair|${t.id}|${dept.code}`, v))} />
                      {!locked && !sent && <div className="mt-1 text-xs font-semibold text-brand-700">● Not sent yet</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      )}
      {!locked && tasks.length > 0 && (
        <ConfirmBar total={tasks.length} assigned={tasks.filter((t) => pick(t.id).length > 0).length} changes={changes} sendTo="the faculty you picked"
          onConfirm={() => { update((d) => confirmChair(d, dept.code, me.id)); toast("Department assignments confirmed. They are now final."); }} />
      )}
    </>
  );
}
