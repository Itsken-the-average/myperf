// "Confirm" bar at the bottom of every assigning page (Assign APCR, Office OPCR, Department tasks).
// Picks are saved as a draft. Once confirmed, the assignments are final for the rating period.
import { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { Button, Modal } from "./ui";
import { fmtDateTime } from "../lib/format";
import { PERIOD_NAME } from "../store/actions";

/** Green notice shown at the top once the assignments are confirmed. */
export function LockedNotice({ at }: { at: string }) {
  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">
      <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div><b>Final.</b> Confirmed {fmtDateTime(at)}. These assignments can't be changed for {PERIOD_NAME}.</div>
    </div>
  );
}

export function ConfirmBar({ total, assigned, changes, sendTo, onConfirm }:
  { total: number; assigned: number; changes: number; sendTo: string; onConfirm: () => void }) {
  const [ask, setAsk] = useState(false);
  const left = total - assigned;
  return (
    <>
      <div className="sticky bottom-0 z-20 mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
        <div className="min-w-0 flex-1">
          <div className="font-bold">{left === 0 ? `All ${total} tasks are assigned` : `${assigned} of ${total} tasks assigned · ${left} left`}</div>
          <div className="text-xs text-slate-500">
            {changes > 0 ? `${changes} change${changes > 1 ? "s" : ""} not sent yet. ` : ""}Nothing is final until you confirm. After confirming, you can't change it for {PERIOD_NAME}.
          </div>
        </div>
        <Button variant="primary" disabled={left > 0} onClick={() => setAsk(true)}><ShieldCheck className="h-4 w-4" /> Confirm assignments</Button>
      </div>
      {ask && (
        <Modal open onClose={() => setAsk(false)} title="Confirm assignments?" width={480}
          footer={<><Button onClick={() => setAsk(false)}>Cancel</Button><Button variant="primary" onClick={() => { setAsk(false); onConfirm(); }}>Yes, confirm</Button></>}>
          <p className="text-sm">All {total} tasks will be sent to {sendTo}.</p>
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>This is <b>final</b>. You can't change who is assigned for the rest of {PERIOD_NAME}. It will then go for review.</span>
          </div>
        </Modal>
      )}
    </>
  );
}
