import { useRef } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { useStore } from "../../store/Store";
import { releaseTemplate, setTemplate } from "../../store/actions";
import { fileSize, fmtDate, fmtDateTime } from "../../lib/format";
import { Button, Card, PageHeader, Pill } from "../../components/ui";

function TemplateCard({ kind }: { kind: "opcr" | "ipcr" }) {
  const { state, update, toast } = useStore();
  const t = state.templates[kind];
  const input = useRef<HTMLInputElement>(null);
  const name = kind.toUpperCase();
  const pick = (f?: File) => {
    if (!f) return;
    if (!/\.xlsx?$/i.test(f.name)) { toast("Please choose an .xlsx file."); return; }
    update((d) => setTemplate(d, kind, f.name, fileSize(f.size)));
    toast(`${name} template uploaded.`);
  };
  return (
    <Card className="flex flex-col">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="font-bold">{name} template</h2>
          <p className="text-xs text-slate-500">{kind === "opcr" ? "Used for every office's OPCR" : "Used for every employee's IPCR"}</p>
        </div>
        <Pill tone={t.file ? "green" : "amber"}>{t.file ? "Loaded" : "Not loaded"}</Pill>
      </div>
      <input ref={input} type="file" accept=".xlsx,.xls" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      {t.file ? (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <FileSpreadsheet className="h-6 w-6 text-emerald-600" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{t.file}</div>
            <div className="text-xs text-slate-500">Uploaded {fmtDate(t.uploadedAt)} · {t.size}</div>
          </div>
          <button type="button" className="text-xs font-semibold text-brand-600 underline" onClick={() => toast(`Opening ${t.file} (sample).`)}>Preview</button>
          <button type="button" className="text-xs font-semibold text-brand-600 underline" onClick={() => input.current?.click()}>Replace</button>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
          className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-sm hover:border-brand-500">
          <Upload className="h-5 w-5 text-slate-500" /> <b>Drop the .xlsx file here</b><span className="text-xs text-slate-500">or click to upload</span>
        </button>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-6">
        <span className="text-xs text-slate-500">{t.released ? `Released ${fmtDateTime(t.released)}` : t.file ? "Not released yet" : "Upload the template first to release it."}</span>
        <Button variant="primary" disabled={!t.file || !!t.released} onClick={() => { update((d) => releaseTemplate(d, kind)); toast(`${name} template released to all users.`); }}>
          {t.released ? "Released" : "Release"}
        </Button>
      </div>
    </Card>
  );
}

export default function Templates() {
  return (
    <>
      <PageHeader title="Templates" sub="Upload the official OPCR and IPCR templates, then release them. Every OPCR and IPCR in MyPerf uses these templates." />
      <div className="grid gap-5 md:grid-cols-2"><TemplateCard kind="opcr" /><TemplateCard kind="ipcr" /></div>
    </>
  );
}
