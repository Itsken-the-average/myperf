// "Do you agree with your rating?" bar shown after an IPCR or OPCR is rated.
import { Button, Card, Pill } from "./ui";
import { adjectival, f2 } from "../lib/rating";
import { fmtDate } from "../lib/format";

export function AgreeBar({ total, from, until, decision, decidedAt, onAgree, onAppeal, appealNo }:
  { total: number; from: string; until: string; decision?: "agreed" | "appealed"; decidedAt?: string; onAgree: () => void; onAppeal: () => void; appealNo?: string }) {
  return (
    <Card className="no-print flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="text-[15px] font-bold">{decision ? "Your answer to the rating" : "Do you agree with your rating?"}</div>
        <div className="mt-1 text-[13px] text-slate-500">
          Final rating <b className="text-slate-900">{f2(total)} · {adjectival(total)}</b> from {from}
          {!decision && <> · You can appeal until {fmtDate(until)}.</>}
        </div>
      </div>
      {decision === "agreed" && <Pill tone="green">You agreed · {fmtDate(decidedAt)}</Pill>}
      {decision === "appealed" && <Pill tone="amber">Appeal filed{appealNo ? ` · ${appealNo}` : ""} · {fmtDate(decidedAt)}</Pill>}
      {!decision && (
        <div className="flex gap-2">
          <Button onClick={onAppeal}>Appeal</Button>
          <Button variant="primary" onClick={onAgree}>I agree</Button>
        </div>
      )}
    </Card>
  );
}
