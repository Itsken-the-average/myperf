// A spreadsheet layout (cells, merged cells, colors, borders, column widths).
// The same layout is used for the on-screen "Excel view" and the downloaded .xlsx file,
// so both always match the MSUN IPCR / OPCR template.

export interface Cell {
  v: string | number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  fill?: string;            // hex without #, e.g. "FFFF00"
  align?: "left" | "center" | "right";
  valign?: "top" | "middle";
  border?: boolean;         // thin border around the cell
  wrap?: boolean;
  size?: number;            // font size in points (default 11)
}

export interface Grid {
  sheet: string;            // tab name, e.g. "IPCR"
  code: string;             // form code number
  widths: number[];         // column widths in Excel characters, index 0 = column A
  rows: Map<number, Map<number, Cell>>; // 1-based row -> 1-based col -> cell
  heights: Map<number, number>;          // row height in points
  merges: [number, number, number, number][]; // r1, c1, r2, c2 (1-based, inclusive)
  lastRow: number;
}

export function newGrid(sheet: string, code: string, widths: number[]): Grid {
  return { sheet, code, widths, rows: new Map(), heights: new Map(), merges: [], lastRow: 0 };
}

export function put(g: Grid, r: number, c: number, cell: Cell | string | number) {
  const v: Cell = typeof cell === "object" ? cell : { v: cell };
  if (!g.rows.has(r)) g.rows.set(r, new Map());
  g.rows.get(r)!.set(c, v);
  g.lastRow = Math.max(g.lastRow, r);
}

/** Merge a block; the value/style of the first cell is used. Bordered blocks get borders on every cell. */
export function merge(g: Grid, r1: number, c1: number, r2: number, c2: number, cell?: Cell | string | number) {
  if (cell !== undefined) put(g, r1, c1, cell);
  if (r2 > r1 || c2 > c1) g.merges.push([r1, c1, r2, c2]);
  const first = g.rows.get(r1)?.get(c1);
  if (first?.border || first?.fill) {
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) {
      if (r === r1 && c === c1) continue;
      put(g, r, c, { v: "", border: first.border, fill: first.fill });
    }
  }
  g.lastRow = Math.max(g.lastRow, r2);
}

export function height(g: Grid, r: number, pt: number) {
  g.heights.set(r, pt);
}

export function colLetter(n: number): string {
  let s = "";
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/** Download the grid as a real .xlsx file (borders, colors and merged cells kept). */
export async function downloadXlsx(filename: string, g: Grid) {
  const { buildXlsx } = await import("./xlsx");
  const bytes = buildXlsx(g);
  const blob = new Blob([bytes as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Simple table download (used by Reports). */
export async function downloadTable(filename: string, sheet: string, header: string[], rows: (string | number)[][]) {
  const g = newGrid(sheet, "", header.map((h) => Math.max(12, h.length + 4)));
  header.forEach((h, i) => put(g, 1, i + 1, { v: h, bold: true, fill: "D9E2F3", border: true, align: "center" }));
  rows.forEach((r, ri) => r.forEach((v, ci) => put(g, ri + 2, ci + 1, { v, border: true })));
  await downloadXlsx(filename, g);
}
