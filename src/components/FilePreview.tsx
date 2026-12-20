// Evidence preview pop-up (the demo keeps only the file name, size and time).
import { FileText } from "lucide-react";
import type { FileRef } from "../data/types";
import { fmtDateTime, timingLabel } from "../lib/format";
import { useStore } from "../store/Store";
import { nameOf } from "../store/selectors";
import { Button, Modal, Pill } from "./ui";

export function FilePreview({ file, deadline, onClose }: { file: FileRef | null; deadline?: string; onClose: () => void }) {
  const { state, toast } = useStore();
  if (!file) return null;
  return (
    <Modal open onClose={onClose} title={file.name} sub={`Uploaded ${fmtDateTime(file.uploadedAt)} by ${nameOf(state, file.by)} · saved by MyPerf`} width={560}
      footer={<><Button onClick={onClose}>Close</Button><Button variant="primary" onClick={() => toast(`${file.name} downloaded (sample file).`)}>Download</Button></>}>
      {deadline && <div><Pill tone="blue">{timingLabel(file.uploadedAt, deadline)}</Pill></div>}
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
        <FileText className="h-10 w-10" />
        <span className="text-sm">Preview of {file.name}</span>
        <span className="text-xs">{file.size}</span>
      </div>
    </Modal>
  );
}
