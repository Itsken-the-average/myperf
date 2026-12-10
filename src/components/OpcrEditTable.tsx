// Read-only OPCR table used by the OME, PMT and Chancellor review pages.
import type { OpcrRow } from "../types";
import { Badge } from "./ui";
import { BandRow, FormTableShell, GroupRow, MfoCell, toLines } from "./FormTable";

export function OpcrReadTable({ rows, showEdited }: { rows: OpcrRow[]; showEdited?: boolean }) {
  const total = rows.reduce((a, r) => a + r.weight, 0);
  return (
    <FormTableShell head={<>
      <th className="px-4 py-3 text-xs font-semibold text-slate-500">Major final output</th>
      <th className="px-4 py-3 text-xs font-semibold text-slate-500">PAP</th>
      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Target</th>
      <th className="px-4 py-3 text-xs font-semibold text-slate-500">% (g)</th>
      <th className="px-4 py-3 text-xs font-semibold text-slate-500">Accountable</th>
    </>} foot={<tr><td colSpan={3} className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Total</td><td className="px-4 py-3 font-bold">{total}%</td><td /></tr>}>
      {toLines(rows).map((l, i) =>
        l.kind === "band" ? <BandRow key={i} label={l.label} weight={l.weight} cols={5} weightCol={3} />
        : l.kind === "group" ? <GroupRow key={i} label={l.label} cols={5} />
        : (
          <tr key={l.row.id} className={showEdited && l.row.edited ? "bg-brand-50/50" : ""}>
            <MfoCell code={l.row.code} mfo={l.row.mfo} sub={l.row.measure} />
            <td className="px-4 py-2.5 text-slate-600">{l.row.pap}</td>
            <td className="px-4 py-2.5 text-right font-semibold">{l.row.target}</td>
            <td className="px-4 py-2.5">{l.row.weight}%</td>
            <td className="px-4 py-2.5 text-slate-600">{l.row.accountable} {showEdited && l.row.edited && <span className="ml-2"><Badge tone="blue">Edited by Dean</Badge></span>}</td>
          </tr>
        ))}
    </FormTableShell>
  );
}
