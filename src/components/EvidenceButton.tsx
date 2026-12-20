// One "☰" button with the number of evidence files. Clicking it shows the list.
// Long file names are cut and end with "..." (hover to see the full name).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu as MenuIcon, FileText, X } from "lucide-react";
import type { FileRef } from "../data/types";
import { fmtDateTime } from "../lib/format";

export function EvidenceButton({ files, onOpen, onRemove, note, title = "Evidence" }:
  { files: FileRef[]; onOpen?: (f: FileRef) => void; onRemove?: (f: FileRef) => void; note?: (f: FileRef) => string; title?: string }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pos) return;
    const close = (e: Event) => {
      if (e.type === "mousedown" && (box.current?.contains(e.target as Node) || btn.current?.contains(e.target as Node))) return;
      setPos(null);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setPos(null);
    window.addEventListener("mousedown", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("keydown", key);
    };
  }, [pos]);

  const toggle = () => {
    if (pos) return setPos(null);
    const r = btn.current!.getBoundingClientRect();
    const w = 300;
    setPos({ top: Math.min(r.bottom + 6, window.innerHeight - 280), left: Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) });
  };

  return (
    <>
      <button ref={btn} type="button" onClick={toggle} aria-expanded={!!pos} aria-label={`${title}: ${files.length} file(s)`}
        className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2 text-xs font-semibold ${pos ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-300 bg-white text-slate-700 hover:border-brand-500"}`}>
        <MenuIcon className="h-4 w-4" aria-hidden />
        <span className="rounded-full bg-brand-600 px-1.5 text-[11px] leading-[18px] text-white">{files.length}</span>
      </button>
      {pos && createPortal(
        <div ref={box} role="dialog" aria-label={title} className="fixed z-[60] w-[300px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl" style={pos}>
          <div className="px-2 pb-1.5 pt-1 text-xs font-bold text-slate-500">{title} · {files.length}</div>
          {files.length === 0 && <div className="px-2 py-3 text-xs text-slate-500">No files yet.</div>}
          <ul className="max-h-60 overflow-y-auto">
            {files.map((f) => (
              <li key={f.id} className="flex items-center gap-1 rounded-lg hover:bg-slate-50">
                <button type="button" title={f.name} onClick={() => { setPos(null); onOpen?.(f); }} className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left">
                  <FileText className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{f.name}</span>
                    <span className="block truncate text-[11px] text-slate-500">{note ? `${note(f)} · ` : ""}{f.size} · {fmtDateTime(f.uploadedAt)}</span>
                  </span>
                </button>
                {onRemove && (
                  <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onRemove(f)} className="mr-1 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><X className="h-3.5 w-3.5" /></button>
                )}
              </li>
            ))}
          </ul>
        </div>, document.body)}
    </>
  );
}
