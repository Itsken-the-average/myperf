// "Upload evidence" pop-up: images or PDFs, more than one file. MyPerf saves the upload time.
import { useRef, useState } from "react";
import { FileText, Upload } from "lucide-react";
import type { FileRef } from "../data/types";
import { nowISO } from "../lib/clock";
import { fileSize, fmtDate, fmtDateTime, timingLabel, uid } from "../lib/format";
import { Button, Modal, Pill } from "./ui";

export function UploadModal({ open, onClose, title, meta, deadline, byId, existing, onDone, onRemove }:
  { open: boolean; onClose: () => void; title: string; meta: string; deadline: string; byId: string; existing: FileRef[];
    onDone: (files: FileRef[]) => void; onRemove: (fileId: string) => void }) {
  const [added, setAdded] = useState<FileRef[]>([]);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const take = (list: FileList | null) => {
    if (!list) return;
    const ok: FileRef[] = [];
    for (const f of Array.from(list)) {
      if (!/^image\//.test(f.type) && f.type !== "application/pdf" && !/\.(pdf|png|jpe?g)$/i.test(f.name)) {
        setError(`${f.name} is not an image or PDF.`);
        continue;
      }
      ok.push({ id: uid("f"), name: f.name, size: fileSize(f.size), uploadedAt: nowISO(), by: byId });
    }
    if (ok.length) setError("");
    setAdded((a) => [...a, ...ok]);
  };
  const close = () => { setAdded([]); setError(""); onClose(); };
  const all = [...existing, ...added];

  return (
    <Modal open={open} onClose={close} title="Upload evidence" width={620}
      footer={<><Button onClick={close}>Cancel</Button><Button variant="primary" onClick={() => { onDone(added); setAdded([]); onClose(); }}>Done</Button></>}>
      <div className="rounded-xl bg-slate-50 p-4">
        <div className="font-semibold">{title}</div>
        <div className="mt-0.5 text-xs text-slate-500">{meta}</div>
        <div className="mt-1 text-xs font-semibold">Deadline: {fmtDate(deadline + "T00:00:00")}</div>
      </div>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files); }}
        className={`flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center ${drag ? "border-brand-500 bg-brand-50" : "border-slate-300"}`}>
        <Upload className="h-6 w-6 text-slate-500" />
        <p className="font-semibold">Drag images or PDFs here</p>
        <p className="text-xs text-slate-500">or</p>
        <Button size="sm" onClick={() => input.current?.click()}>Browse files</Button>
        <input ref={input} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
        <p className="text-xs text-slate-500">JPG, PNG or PDF · you can add more than one file</p>
      </div>
      {error && <p className="text-sm font-medium text-red-700">{error}</p>}
      {all.length > 0 && (
        <div>
          <div className="mb-2 text-[13px] font-bold">Files ({all.length})</div>
          <ul className="flex flex-col gap-2">
            {all.map((f) => (
              <li key={f.id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
                <FileText className="h-4 w-4 text-slate-500" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold">{f.name}</div>
                  <div className="text-xs text-slate-500">{f.size} · Uploaded {fmtDateTime(f.uploadedAt)} (saved by MyPerf)</div>
                </div>
                <Pill>{timingLabel(f.uploadedAt, deadline)}</Pill>
                <button type="button" className="text-xs font-semibold text-red-700 underline"
                  onClick={() => (added.some((a) => a.id === f.id) ? setAdded((a) => a.filter((x) => x.id !== f.id)) : onRemove(f.id))}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}
