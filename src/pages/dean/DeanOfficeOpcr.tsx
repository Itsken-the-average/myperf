// Office OPCR for the Dean: the approved Office A OPCR with its approval steps.
import { Check } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { Badge, Button, Card, LoadingState, Note, PageHeader } from "../../components/ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "../../components/FormTable";
import { useLoading } from "../../lib/useLoading";

const steps = [["Entered by the OME", "June 22, 2026"], ["Your review", "June 24, 2026"], ["OME check", "June 27, 2026"], ["You agree", "June 30, 2026"], ["PMT review", "July 8, 2026"], ["Chancellor approval", "July 15, 2026"]];

export default function DeanOfficeOpcr() {
  const { state } = useStore();
  const loading = useLoading();
  const opcr = state.opcrs.find((o) => o.office === "Office A")!;
  return (
    <>
      <PageHeader title="Office OPCR" subtitle="Office A's targets for July to December 2026. Faculty IPCRs are cascaded from these rows."
        actions={<Button variant="secondary" onClick={() => window.print()}>Print preview</Button>} />
      {loading ? <LoadingState /> : (
        <>
          <Card className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-bold text-slate-900">{opcr.code}</p><p className="text-xs text-slate-500">Office A · July to December 2026</p></div>
              <Badge tone="green">Approved</Badge>
            </div>
            <ol className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 xl:grid-cols-6">
              {steps.map(([t, d]) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-3.5 w-3.5" /></span>
                  <span><span className="block text-xs font-semibold text-slate-900">{t}</span><span className="text-[11px] text-slate-500">{d}</span></span>
                </li>
              ))}
            </ol>
          </Card>
          <FormTableShell head={<>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">PAP</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">% (g)</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500">Accountable</th>
          </>}>
            {toLines(opcr.rows).map((l, i) =>
              l.kind === "band" ? <BandRow key={i} label={l.label} weight={l.weight} cols={5} weightCol={3} />
              : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={5} />
              : (
                <tr key={l.row.id}>
                  <MfoCell code={l.row.code} mfo={l.row.mfo} sub={l.row.measure} />
                  <td className="px-4 py-2.5 text-slate-600">{l.row.pap}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{l.row.target}</td>
                  <td className="px-4 py-2.5">{l.row.weight}%</td>
                  <td className="px-4 py-2.5 text-slate-600">{l.row.accountable}</td>
                </tr>
              ))}
          </FormTableShell>
          <Note>The approved OPCR is locked. Changes need an amendment reviewed by the PMT.</Note>
        </>
      )}
    </>
  );
}
