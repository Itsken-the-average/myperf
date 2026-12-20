// Reads the sheet names of an .xlsx file in the browser (no outside package).
// An .xlsx file is a zip; the sheet names are in xl/workbook.xml.
export async function readSheetNames(file: File): Promise<string[] | null> {
  try {
    const buf = new Uint8Array(await file.arrayBuffer());
    const dv = new DataView(buf.buffer);
    // find the "end of central directory" record (signature 0x06054b50) near the end
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) return null;
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) return null;
      const method = dv.getUint16(p + 10, true);
      const size = dv.getUint32(p + 20, true);
      const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commentLen = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      const name = dec.decode(buf.subarray(p + 46, p + 46 + nameLen));
      if (name === "xl/workbook.xml") {
        const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
        const data = buf.subarray(start, start + size);
        let xml: string;
        if (method === 0) xml = dec.decode(data);
        else if (method === 8 && typeof DecompressionStream !== "undefined") {
          const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
          xml = await new Response(stream).text();
        } else return null;
        return [...xml.matchAll(/<sheet\b[^>]*\bname="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
      }
      p += 46 + nameLen + extraLen + commentLen;
    }
    return null;
  } catch {
    return null;
  }
}
