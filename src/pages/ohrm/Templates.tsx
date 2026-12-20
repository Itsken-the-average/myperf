// OHRM uploads the official OPCR and IPCR templates (.xlsx), checks them, then releases them.
// After upload: Preview, Replace, Remove. Release asks first.
import { useRef, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Eye, FileSpreadsheet, Replace, Trash2, Upload } from "lucide-react";
import { useStore } from "../../store/Store";
import { REQUIRED_SHEETS, releaseTemplate, removeTemplate, setTemplate } from "../../store/actions";
import { readSheetNames } from "../../lib/xlsxSheets";
import { fileSize, fmtDate, fmtDateTime } from "../../lib/format";
import { now } from "../../lib/clock";
import { Button, Card, Modal, PageHeader, Pill } from "../../components/ui";

/** "today, 10:42 AM" / "yesterday, 3:15 PM" / "Jul 2, 2027, 9:00 AM" */
function when(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso), n = now();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
  const day = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  if (day(d) === day(n)) return `today, ${time}`;
  if (day(d) === day(new Date(n.getTime() - 86400000))) return `yesterday, ${time}`;
  return `${fmtDate(iso)}, ${time}`;
}

const outline = "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border text-[13px] font-semibold transition disabled:opacity-40";

function TemplateCard({ kind }: { kind: "opcr" | "ipcr" }) {
  const { state, update, toast } = useStore();
  const t = state.templates[kind];
  const input = useRef<HTMLInputElement>(null);
  const name = kind.toUpperCase();
  const who = kind === "opcr" ? "every office" : "every employee";
  const [ask, setAsk] = useState<"remove" | "release" | "preview" | null>(null);
  const [busy, setBusy] = useState(false);

  const pick = async (f?: File) => {
    if (!f) return;
    if (!/\.xlsx$/i.test(f.name)) { toast("Please choose an .xlsx file."); return; }
    setBusy(true);
    const sheets = await readSheetNames(f);
    setBusy(false);
    update((d) => setTemplate(d, kind, f.name, fileSize(f.size), sheets));
    toast(`${name} template uploaded.`);
  };

  const pill = !t.file ? <Pill tone="amber">Not loaded</Pill>
    : t.released ? <Pill tone="green"><Check className="mr-1 inline h-3 w-3" />Released</Pill>
    : <Pill tone="green"><Check className="mr-1 inline h-3 w-3" />Uploaded</Pill>;
  const bad = t.check === "missing";

  return (
    <Card className="flex flex-col">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="font-bold">{name} template</h2>
          <p className="text-xs text-slate-500">Used for {who}'s {name}</p>
        </div>
        {pill}
      </div>
      <input ref={input} type="file" accept=".xlsx" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />

      {t.file ? (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <FileSpreadsheet className="h-6 w-6 shrink-0 text-emerald-600" aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold" title={t.file}>{t.file}</div>
              <div className="text-xs text-slate-500">Uploaded {when(t.uploadedAt)} · {t.size}</div>
            </div>
          </div>
          <p className={`mt-3 flex items-start gap-1.5 text-xs ${bad ? "text-red-700" : t.check === "ok" ? "text-emerald-700" : "text-amber-700"}`} role="status">
            {bad ? <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" /> : t.check === "ok" ? <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" /> : <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />}
            {bad ? `Template check failed: sheet ${t.missing!.join(", ")} not found. Upload the correct file.`
              : t.check === "ok" ? "Template checked: all required sheets found"
              : "Could not check the sheets in this file. Open Preview to look at it."}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setAsk("preview")} className={`${outline} border-brand-300 text-brand-700 hover:bg-brand-50`}><Eye className="h-4 w-4" /> Preview</button>
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className={`${outline} border-brand-300 text-brand-700 hover:bg-brand-50`}><Replace className="h-4 w-4" /> Replace</button>
            <button type="button" onClick={() => setAsk("remove")} className={`${outline} border-red-300 text-red-700 hover:bg-red-50`}><Trash2 className="h-4 w-4" /> Remove</button>
          </div>
        </>
      ) : (
        <button type="button" disabled={busy} onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
          className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-sm hover:border-brand-500">
          <Upload className="h-5 w-5 text-slate-500" /> <b>{busy ? "Checking the file…" : "Drop the .xlsx file here"}</b><span className="text-xs text-slate-500">or click to upload</span>
        </button>
      )}

      <div className="min-h-6 flex-1" />
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500">{t.released ? `Released ${fmtDateTime(t.released)}` : t.file ? "Not released yet" : "Upload the template first to release it."}</span>
        <Button variant="primary" disabled={!t.file || !!t.released || bad} onClick={() => setAsk("release")}>{t.released ? "Released" : "Release"}</Button>
      </div>

      {ask === "release" && (
        <Modal open onClose={() => setAsk(null)} title="Release this template?" width={440} center
          footer={<><Button onClick={() => setAsk(null)}>Cancel</Button><Button variant="primary" onClick={() => { update((d) => releaseTemplate(d, kind)); setAsk(null); toast(`${name} template released to ${who}.`); }}>Release</Button></>}>
          <p className="text-sm text-slate-600"><b className="text-slate-900">{t.file}</b> will become the {name} template for {who}. You can replace it later, but {kind === "opcr" ? "offices" : "employees"} that already started will keep the old version.</p>
        </Modal>
      )}
      {ask === "remove" && (
        <Modal open onClose={() => setAsk(null)} title="Remove this template?" width={440} center tone="danger"
          footer={<><Button onClick={() => setAsk(null)}>Cancel</Button><Button variant="danger" onClick={() => { update((d) => removeTemplate(d, kind)); setAsk(null); toast(`${name} template removed.`); }}>Remove</Button></>}>
          <p className="text-sm text-slate-600"><b className="text-slate-900">{t.file}</b> will be deleted{t.released ? " and no longer used for new forms" : ""}. You can upload a new file after.</p>
        </Modal>
      )}
      {ask === "preview" && (
        <Modal open onClose={() => setAsk(null)} title={t.file ?? "Preview"} sub={`${t.size} · uploaded ${when(t.uploadedAt)}`} width={440}
          footer={<Button onClick={() => setAsk(null)}>Close</Button>}>
          <div className="text-xs font-bold text-slate-600">Sheets in this file</div>
          {t.sheets?.length ? (
            <ul className="flex flex-col gap-1">
              {t.sheets.map((s) => {
                const req = REQUIRED_SHEETS[kind].includes(s.trim().toUpperCase());
                return <li key={s} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-[13px]"><span className="font-semibold">{s}</span>{req && <Pill tone="green">Required · found</Pill>}</li>;
              })}
            </ul>
          ) : <p className="text-[13px] text-slate-500">The sheet names could not be read from this file.</p>}
          <p className="text-xs text-slate-500">Required sheet for the {name}: <b>{REQUIRED_SHEETS[kind].join(", ")}</b>.</p>
        </Modal>
      )}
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
