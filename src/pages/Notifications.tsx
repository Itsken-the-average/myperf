import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ChevronRight, ExternalLink } from "lucide-react";
import { useMe, useStore } from "../store/Store";
import { markAllRead } from "../store/actions";
import { fmtDateTime } from "../lib/format";
import { Button, Card, Empty, Modal, PageHeader, Pill } from "../components/ui";
import type { Notice } from "../data/types";

// Readable name of the page a notification points to.
const PAGES: [string, string][] = [
  ["/appeals", "Appeals"], ["/grade", "Grading"], ["/submit", "Submit office OPCR"], ["/office-opcr", "Office OPCR"],
  ["/monitoring", "Monitoring"], ["/my-ipcr", "My IPCR"], ["/graded", "Graded IPCR"], ["/deadlines", "Deadlines"],
  ["/submissions", "Submissions"], ["/apcr", "APCR"], ["/assign", "Assign APCR"], ["/review", "Review OPCR / IPCR"],
  ["/tasks", "Department tasks"], ["/templates", "Templates"], ["/reports", "Reports"], ["/dashboard", "Dashboard"],
];
const pageOf = (link?: string) => (link ? PAGES.find(([k]) => link.includes(k))?.[1] ?? "Related page" : null);
const kindOf = (t: string) => /appeal/i.test(t) ? "Appeal" : /deadline|remind/i.test(t) ? "Deadline" : /grade|rated/i.test(t) ? "Rating" : /submit/i.test(t) ? "Submission" : /assign|task/i.test(t) ? "Task" : "Update";

export default function Notifications() {
  const me = useMe();
  const { state, update } = useStore();
  const nav = useNavigate();
  const list = state.notices.filter((n) => n.to === me.id);
  const [sel, setSel] = useState<Notice | null>(null);
  const open = (n: Notice) => {
    update((d) => { const x = d.notices.find((y) => y.id === n.id); if (x) x.read = true; });
    setSel(n);
  };
  return (
    <>
      <PageHeader title="Notifications" sub={`${list.filter((n) => !n.read).length} unread`}
        right={<Button onClick={() => update((d) => markAllRead(d, me.id))} disabled={!list.some((n) => !n.read)}>Mark all as read</Button>} />
      {list.length === 0 ? <Empty icon={<Bell className="h-8 w-8" />} title="No notifications yet" /> : (
        <Card pad={false}>
          <ul>
            {list.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => open(n)} className="flex w-full items-start gap-3 border-b border-slate-100 px-5 py-4 text-left last:border-0 hover:bg-slate-50">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-slate-200" : "bg-brand-600"}`} />
                  <span className="flex-1">
                    <span className={`block text-sm ${n.read ? "" : "font-semibold"}`}>{n.text}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{kindOf(n.text)} · {fmtDateTime(n.at)}</span>
                  </span>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {sel && (
        <Modal open onClose={() => setSel(null)} title="Notification" sub={fmtDateTime(sel.at)} width={520}
          footer={<><Button onClick={() => setSel(null)}>Close</Button>
            {sel.link && <Button variant="primary" onClick={() => { const l = sel.link!; setSel(null); nav(l); }}><ExternalLink className="h-4 w-4" /> Open {pageOf(sel.link)}</Button>}</>}>
          <div className="flex gap-2"><Pill tone="blue">{kindOf(sel.text)}</Pill><Pill tone="green">Read</Pill></div>
          <p className="text-[15px] leading-relaxed">{sel.text}</p>
          <dl className="grid grid-cols-[110px_1fr] gap-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-[13px]">
            <dt className="text-slate-500">Sent to</dt><dd className="font-semibold">{me.name}</dd>
            <dt className="text-slate-500">Received</dt><dd>{fmtDateTime(sel.at)}</dd>
            <dt className="text-slate-500">Related to</dt><dd>{pageOf(sel.link) ?? "General update"}</dd>
          </dl>
        </Modal>
      )}
    </>
  );
}
