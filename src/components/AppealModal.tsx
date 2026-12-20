// "Appeal your rating" pop-up: pick tasks, write the reason, add files.
import { useRef, useState } from "react";
import { Check } from "lucide-react";
import type { FileRef, Grade } from "../data/types";
import { nowISO } from "../lib/clock";
import { fileSize, fmtDate, uid } from "../lib/format";
import { avgOf, f2 } from "../lib/rating";
import { Button, FileChip, Modal } from "./ui";

export function AppealModal({ open, onClose, title, ratingLine, tasks, until, goesTo, byId, onSubmit }:
  { open: boolean; onClose: () => void; title: string; ratingLine: string; tasks: { id: string; task: string; grade: Grade }[];
    until: string; goesTo: string; byId: string; onSubmit: (p: { taskIds: string[]; reason: string; files: FileRef[] }) => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [files, setFiles] = useState<FileRef[]>([]);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const reset = () => { setPicked([]); setReason(""); setFiles([]); setTried(false); };
  const close = () => { reset(); onClose(); };
  const valid = picked.length > 0 && reason.trim().length >= 10;

  return (
    <Modal open={open} onClose={close} title={title} sub={`You can appeal until ${fmtDate(until)} (10 days after rating).`} width={620}
      footer={<><Button onClick={close}>Cancel</Button>
        <Button variant="primary" onClick={() => { setTried(true); if (valid) { onSubmit({ taskIds: picked, reason: reason.trim(), files }); reset(); onClose(); } }}>Submit appeal</Button></>}>
      <div className="rounded-lg bg-slate-50 px-4 py-3 text-[13px]">{ratingLine}</div>
      <div>
        <div className="mb-1.5 text-[13px] font-bold">Tasks you are appealing</div>
        <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 px-3 py-1">
          {tasks.map((t) => {
            const on = picked.includes(t.id);
            return (
              <button key={t.id} type="button" onClick={() => setPicked((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                className="flex w-full items-center gap-3 py-2 text-left text-[13px]">
                <span className={`flex h-[18px] w-[18px] items-center justify-center rounded border ${on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-400"}`}>{on && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                <span className="flex-1">{t.task}</span>
                <span className="text-slate-500">A = {f2(avgOf(t.grade))}</span>
              </button>
            );
          })}
        </div>
        {tried && picked.length === 0 && <p className="mt-1 text-xs font-medium text-red-700">Pick at least one task.</p>}
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-bold">Reason for the appeal</span>
        <textarea rows={5} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain why the rating should be reviewed"
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500" />
        {tried && reason.trim().length < 10 && <span className="text-xs font-medium text-red-700">Write the reason (at least 10 characters).</span>}
      </label>
      <div>
        <div className="mb-1.5 text-[13px] font-bold">Supporting files (optional)</div>
        <div className="flex flex-wrap items-center gap-2">
          {files.map((f) => <FileChip key={f.id} file={f} />)}
          <Button size="sm" onClick={() => input.current?.click()}>Add files</Button>
          <input ref={input} type="file" multiple accept="image/*,application/pdf" className="hidden"
            onChange={(e) => { const l = Array.from(e.target.files ?? []); setFiles((f) => [...f, ...l.map((x) => ({ id: uid("f"), name: x.name, size: fileSize(x.size), uploadedAt: nowISO(), by: byId }))]); e.target.value = ""; }} />
        </div>
      </div>
      <div className="text-[13px] text-slate-500">Goes to: OHRM (logged), then {goesTo}</div>
    </Modal>
  );
}
