// Notifications list for every role, with All / Unread tabs and Mark all as read.
import { useState } from "react";
import { Bell, Calendar, CheckCircle2, Clock, FileText, Gauge, Gavel, Hand, Inbox, Pencil, Trophy, BarChart3, Undo2 } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import { useStore } from "../store/AppStore";
import { Button, Card, EmptyState, LoadingState, PageHeader, Tabs } from "../components/ui";
import { useLoading } from "../lib/useLoading";

const icons = { file: FileText, hand: Hand, pencil: Pencil, clock: Clock, gavel: Gavel, gauge: Gauge, inbox: Inbox, check: CheckCircle2, undo: Undo2, trophy: Trophy, chart: BarChart3, calendar: Calendar, bell: Bell };

const subtitles: Record<string, string> = {
  Faculty: "Updates about your OPCR, IPCR and rating.",
  Dean: "Updates about Office A's OPCR, faculty IPCRs and ratings.",
  OME: "Updates about office OPCRs, the PMT review and office assessments.",
  PMT: "Updates about OPCR reviews, appeals and top performers.",
  Chancellor: "Updates about OPCR approvals, office ratings and top performers.",
  OHRM: "Updates about submissions, appeals and ratings.",
};

export default function Notifications() {
  const { user } = useAuth();
  const { state, update } = useStore();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const loading = useLoading();
  if (!user) return null;
  const list = state.notices[user.role];
  const unread = list.filter((n) => !n.read);
  const shown = tab === "all" ? list : unread;

  return (
    <>
      <PageHeader title="Notifications" subtitle={subtitles[user.role]}
        actions={<Button variant="secondary" disabled={!unread.length} onClick={() => update((s) => s.notices[user.role].forEach((n) => (n.read = true)))}>Mark all as read</Button>} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} tabs={[{ key: "all", label: "All", count: list.length }, { key: "unread", label: "Unread", count: unread.length }]} /></div>
      <Card pad={false}>
        {loading ? <LoadingState /> : shown.length === 0 ? (
          <EmptyState title="You're all caught up" message="There are no unread notifications." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((n) => {
              const Icon = icons[n.icon as keyof typeof icons] ?? Bell;
              return (
                <li key={n.id}>
                  <button type="button" onClick={() => update((s) => { const x = s.notices[user.role].find((y) => y.id === n.id); if (x) x.read = true; })}
                    className={`flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 ${n.read ? "" : "bg-brand-50/40"}`}>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500"><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-900">{n.title}</span>
                      <span className="block text-xs text-slate-500">{n.detail}</span>
                    </span>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-brand-600" aria-label="Unread" />}
                    <span className="shrink-0 text-xs text-slate-500">{n.date}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
