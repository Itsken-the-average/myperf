// Templates: the OHRM loads the fixed OPCR and IPCR Excel templates, then releases them.
import { useRef, useState } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { useStore, pushNotice } from "../../store/AppStore";
import { Alert, Badge, Button, Card, ConfirmDialog, LoadingState, Note, PageHeader, Toast } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function Templates() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "opcr" | "ipcr">("");
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");
  const refs = { opcr: useRef<HTMLInputElement>(null), ipcr: useRef<HTMLInputElement>(null) };
  const t = state.templates;
  const loaded = (t.opcr ? 1 : 0) + (t.ipcr ? 1 : 0);

  function onFile(kind: "opcr" | "ipcr", file?: File) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".xlsx")) { setError("Please choose an Excel file (.xlsx)."); return; }
    setError(""); setBusy(kind);
    setTimeout(() => { update((d) => { d.templates[kind] = file.name; d.templates.released = false; }); setBusy(""); setToast(`${kind.toUpperCase()} template loaded`); }, 900);
  }

  const card = (kind: "opcr" | "ipcr", title: string, who: string) => (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div><h2 className="font-semibold text-slate-900">{title}</h2><p className="text-xs text-slate-500">{who}</p></div>
        <Badge tone={t[kind] ? "green" : "yellow"}>{t[kind] ? "Loaded" : "Not loaded"}</Badge>
      </div>
      <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-4 py-8 text-center">
        {busy === kind ? <LoadingState label="Uploading file..." /> : t[kind] ? (
          <><FileSpreadsheet className="h-10 w-10 text-emerald-600" /><p className="font-semibold text-slate-900">{t[kind]}</p><p className="text-xs text-slate-500">Fixed template · only the OHRM can change it</p></>
        ) : (
          <><Upload className="h-10 w-10 text-slate-300" /><p className="font-semibold text-slate-700">No template loaded yet</p><p className="text-xs text-slate-500">Load the fixed {kind.toUpperCase()} template (.xlsx).</p></>
        )}
        <input ref={refs[kind]} type="file" accept=".xlsx" className="hidden" onChange={(e) => onFile(kind, e.target.files?.[0])} />
        <Button className="mt-2" variant={t[kind] ? "secondary" : "primary"} onClick={() => refs[kind].current?.click()}>{t[kind] ? "Replace file" : "Upload template"}</Button>
      </div>
    </Card>
  );

  return (
    <>
      <PageHeader title="Templates" subtitle="Load the fixed OPCR and IPCR templates, then release them to users." />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          {error && <Alert kind="error">{error}</Alert>}
          {t.released && <Alert kind="success">Templates released. The OME and faculty were notified.</Alert>}
          <div className="grid gap-4 lg:grid-cols-2">{card("opcr", "OPCR Template", "Used by the OME for each office's OPCR")}{card("ipcr", "IPCR Template", "Used for employee reviews and submissions")}</div>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">{loaded} of 2 templates loaded</p>
              <Button disabled={loaded < 2 || t.released} onClick={() => setConfirm(true)}>{t.released ? "Released" : "Release templates"}</Button>
            </div>
          </Card>
          <Note>Releasing makes a draft OPCR for each office and tells each faculty member that the IPCR template is ready.</Note>
        </div>
      )}
      <ConfirmDialog open={confirm} title="Release templates?" confirmLabel="Yes, release" cancelLabel="Not yet" message="The OME and all faculty will be notified."
        onCancel={() => setConfirm(false)} onConfirm={() => {
          update((d) => { d.templates.released = true; pushNotice(d, "OME", "OPCR template released by the OHRM", "Enter each office's OPCR draft from the APCR", "file"); });
          setConfirm(false); setToast("Templates released");
        }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
