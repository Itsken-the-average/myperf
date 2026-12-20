import { Link } from "react-router-dom";
import { useStore } from "../../store/Store";
import { ipcrFormOf, opcrFormOf } from "../../store/selectors";
import { remindOffice } from "../../store/actions";
import { fmtDate, fmtDateTime, greeting } from "../../lib/format";
import { Button, Card, CardTitle, PageHeader, Pill, Progress, Stat, TableWrap, td, th, Cols } from "../../components/ui";
import { officeRows, opcrPill } from "./common";

export default function OhrmDashboard() {
  const { state, update, toast } = useStore();
  const rows = officeRows(state);
  const people = rows.reduce((a, r) => a + r.total, 0);
  const sent = rows.reduce((a, r) => a + r.sent, 0);
  const opcrSent = rows.filter((r) => r.opcr.status !== "open");
  const waitIpcr = state.ipcrForms.filter((f) => f.status === "submitted").length;
  const waitOpcr = state.opcrForms.filter((f) => f.status === "submitted").length;
  const open = state.appeals.filter((a) => a.status === "New" || a.status === "Reviewing" || (a.status === "Re-graded" && !a.decidedAt));
  const late = rows.filter((r) => r.opcr.status === "open");
  const dl = state.deadlines;

  return (
    <>
      <PageHeader title="Dashboard" sub={`${greeting()}, Admin · all offices`} />
      <div className="mb-5 flex flex-wrap gap-4">
        <Stat label="OPCRs submitted" value={`${opcrSent.length} of ${rows.length}`} sub={opcrSent.map((r) => r.office.code).join(", ") || "None yet"} />
        <Stat label="IPCRs submitted" value={`${sent} of ${people}`} sub={`${people ? Math.round((sent * 100) / people) : 0}%`}>
          <div className="mt-2"><Progress pct={people ? Math.round((sent * 100) / people) : 0} showText={false} /></div>
        </Stat>
        <Stat label="Waiting for grade" value={waitIpcr + waitOpcr} sub={`${waitIpcr} IPCRs · ${waitOpcr} OPCRs`} />
        <Stat label="Open appeals" value={open.length} sub={`${open.filter((a) => a.status === "New").length} new`} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardTitle right={<Link to="/ohrm/submissions" className="text-[13px] font-semibold text-brand-600 hover:underline">Open submissions</Link>}>Offices</CardTitle>
            <TableWrap>
              <table className="w-full min-w-[520px] table-fixed">
                <Cols w={[16, 22, 16, 46]} />
                <thead><tr><th className={th}>Office</th><th className={th}>Office OPCR</th><th className={th}>IPCRs</th><th className={th}>IPCR progress</th></tr></thead>
                <tbody>
                  {rows.map((r) => {
                    const p = opcrPill(r.opcr.status);
                    return (
                      <tr key={r.office.code}>
                        <td className={`${td} font-bold`}>{r.office.code}</td>
                        <td className={td}><Pill tone={p.tone}>{p.label}</Pill></td>
                        <td className={td}>{r.sent} of {r.total}</td>
                        <td className={td}><Progress pct={r.pct} tone={r.pct === 100 ? "green" : "blue"} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableWrap>
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card>
            <CardTitle>Deadlines</CardTitle>
            {[["Final IPCR submission", dl.ipcr], ["Final OPCR submission", dl.opcr], ["Final ratings", dl.ratings]].map(([a, b]) => (
              <div key={a} className="flex justify-between border-t border-slate-100 py-2.5 text-[13px]"><span>{a}</span><b>{fmtDate(b + "T00:00:00")}</b></div>
            ))}
          </Card>
          <Card>
            <CardTitle>Recent activity</CardTitle>
            {state.activity.slice(0, 6).map((a) => (
              <div key={a.id} className="border-t border-slate-100 py-2.5 text-[13px]"><div>{a.text}</div><div className="mt-0.5 text-xs text-slate-500">{fmtDateTime(a.at)}</div></div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
