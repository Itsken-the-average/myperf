// Helpers to draw OPCR/IPCR tables with the yellow section rows
// (I. STRATEGIC PRIORITIES 40%) and the peach sub-group rows, like the forms.
import type { ReactNode } from "react";
import type { Section } from "../types";
import { SECTIONS } from "../lib/rating";

export type Line<T> = { kind: "band"; section: Section; label: string; weight: number } | { kind: "group"; label: string } | { kind: "row"; row: T; index: number };

export function toLines<T extends { section: Section; group?: string; weight: number }>(rows: T[]): Line<T>[] {
  const out: Line<T>[] = [];
  for (const s of SECTIONS) {
    const inSection = rows.map((row, index) => ({ row, index })).filter((x) => x.row.section === s.key);
    if (!inSection.length) continue;
    const weight = inSection.reduce((a, x) => a + x.row.weight, 0);
    out.push({ kind: "band", section: s.key, label: s.label, weight });
    let lastGroup = "";
    for (const x of inSection) {
      if (x.row.group && x.row.group !== lastGroup) { out.push({ kind: "group", label: x.row.group }); lastGroup = x.row.group; }
      out.push({ kind: "row", row: x.row, index: x.index });
    }
  }
  return out;
}

/** Yellow section row. `weightCol` = the column index where the % goes. */
export function BandRow({ label, weight, cols, weightCol }: { label: string; weight: number; cols: number; weightCol: number }) {
  return (
    <tr className="bg-band">
      <td colSpan={weightCol} className="px-4 py-2 text-xs font-bold text-amber-900">{label}</td>
      <td className="px-4 py-2 text-xs font-bold text-amber-900">{weight}%</td>
      {cols - weightCol - 1 > 0 && <td colSpan={cols - weightCol - 1} />}
    </tr>
  );
}

export function GroupRow({ label, cols }: { label: string; cols: number }) {
  return <tr className="bg-subband"><td colSpan={cols} className="px-4 py-1.5 text-[11px] font-bold text-orange-900/80">{label}</td></tr>;
}

export function MfoCell({ code, mfo, sub }: { code: string; mfo: string; sub?: string }) {
  return (
    <td className="px-4 py-2.5">
      <span className="block font-semibold text-slate-900">{code} {mfo}</span>
      {sub && <span className="block text-xs text-slate-500">{sub}</span>}
    </td>
  );
}

export function FormTableShell({ head, children, foot }: { head: ReactNode; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200"><tr>{head}</tr></thead>
          <tbody className="divide-y divide-slate-100">{children}</tbody>
          {foot && <tfoot className="border-t border-slate-200">{foot}</tfoot>}
        </table>
      </div>
    </div>
  );
}
