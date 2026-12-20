// "Excel view": draws a form like a real spreadsheet (name box, fx bar, column letters,
// row numbers, gridlines, merged cells, colors and a sheet tab), using the same layout
// that is saved in the downloaded .xlsx file.
import { colLetter, type Grid } from "../lib/sheet";

const PX = 7.2; // pixels per Excel character width

export function SheetView({ grid, maxHeight = 560 }: { grid: Grid; maxHeight?: number }) {
  const cols = grid.widths.length;
  // cells hidden by a merge, and the span of the first cell of each merge
  const hidden = new Set<string>();
  const span = new Map<string, { rs: number; cs: number }>();
  for (const [r1, c1, r2, c2] of grid.merges) {
    span.set(`${r1}:${c1}`, { rs: r2 - r1 + 1, cs: c2 - c1 + 1 });
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (r !== r1 || c !== c1) hidden.add(`${r}:${c}`);
  }
  const rows = Math.max(grid.lastRow + 3, 30);
  return (
    <div className="print-area overflow-hidden rounded-xl border border-slate-300 bg-white text-[11px]">
      {/* name box + formula bar */}
      <div className="no-print flex items-center gap-2 border-b border-slate-300 bg-slate-50 px-2 py-1">
        <span className="w-16 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-center text-slate-600">A1</span>
        <span className="font-serif italic text-slate-400">fx</span>
        <span className="flex-1 truncate rounded border border-slate-300 bg-white px-2 py-0.5 text-slate-700">{grid.code}</span>
      </div>
      <div className="print-area overflow-auto" style={{ maxHeight }}>
        <table className="xl" style={{ width: 40 + grid.widths.reduce((a, w) => a + w * PX, 0) }}>
          <colgroup>
            <col style={{ width: 40 }} />
            {grid.widths.map((w, i) => <col key={i} style={{ width: w * PX }} />)}
          </colgroup>
          <thead>
            <tr>
              <th className="xl-corner" />
              {Array.from({ length: cols }, (_, i) => <th key={i} className="xl-col">{colLetter(i + 1)}</th>)}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, ri) => {
              const r = ri + 1;
              const h = grid.heights.get(r);
              return (
                <tr key={r} style={h ? { height: h * 1.33 } : undefined}>
                  <th className="xl-row">{r}</th>
                  {Array.from({ length: cols }, (_, ci) => {
                    const c = ci + 1;
                    const k = `${r}:${c}`;
                    if (hidden.has(k)) return null;
                    const cell = grid.rows.get(r)?.get(c);
                    const sp = span.get(k);
                    return (
                      <td key={c} rowSpan={sp?.rs} colSpan={sp?.cs}
                        className={cell?.border ? "xl-b" : undefined}
                        style={{
                          background: cell?.fill ? `#${cell.fill}` : undefined,
                          fontWeight: cell?.bold ? 700 : undefined,
                          fontStyle: cell?.italic ? "italic" : undefined,
                          textDecoration: cell?.underline ? "underline" : undefined,
                          textAlign: cell?.align ?? (typeof cell?.v === "number" ? "right" : "left"),
                          verticalAlign: cell?.valign === "top" ? "top" : "middle",
                          fontSize: cell?.size ? `${Math.max(9, cell.size)}px` : undefined,
                          whiteSpace: cell?.wrap === false ? "nowrap" : "pre-wrap",
                        }}>
                        {cell?.v ?? ""}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* sheet tabs */}
      <div className="no-print flex items-center gap-1 border-t border-slate-300 bg-slate-50 px-2">
        <span className="px-1 text-slate-400">◂ ▸</span>
        <span className="-mt-px border-x border-b-2 border-slate-300 border-b-brand-600 bg-white px-4 py-1 font-semibold text-brand-700">{grid.sheet}</span>
        <span className="px-2 py-1 text-slate-400">+</span>
      </div>
    </div>
  );
}
