// Office Ratings: the Chancellor approves each office rating (given by the OME, checked by the OHRM).
import { useState } from "react";
import { Building2 } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { adjectival } from "../../lib/rating";
import type { OfficeRating } from "../../data";
import { Badge, Button, Card, EmptyState, LoadingState, Modal, Note, PageHeader, Pager, Select, TableCard, Tabs, Toast, Toolbar, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function OfficeRatings() {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<"to" | "done">("to");
  const [period, setPeriod] = useState("July to December 2026");
  const [open, setOpen] = useState<OfficeRating | null>(null);
  const [toast, setToast] = useState("");
  const list = state.officeRatings.filter((o) => (tab === "to" ? !o.approved : o.approved));
  return (
    <>
      <PageHeader title="Office Ratings" subtitle="Approve each office rating. The OME gave it and the OHRM checked the IPCRs against it." />
      <Toolbar left={<Tabs value={tab} onChange={setTab} tabs={[{ key: "to", label: "To approve", count: state.officeRatings.filter((o) => !o.approved).length }, { key: "done", label: "Approved", count: state.officeRatings.filter((o) => o.approved).length }]} />}
        right={<Select label="Period" value={period} onChange={setPeriod} options={["July to December 2026", "January to June 2026"]} />} />
      {loading ? <Card><LoadingState /></Card> : period !== "July to December 2026" ? <Card><EmptyState title="No ratings for this period" message="Ratings for January to June 2026 were approved in the old paper process." /></Card> : (
        <TableCard footer={<Pager shown={list.length} total={list.length} />}>
          <thead className="border-b border-slate-200"><tr><th className={th}>Office</th><th className={th}>Office rating</th><th className={th}>IPCR average</th><th className={th}>Rated</th><th className={th}>Cap</th><th className={`${th} text-right`}>Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.length === 0 ? <tr><td colSpan={6}><EmptyState title={tab === "to" ? "All office ratings approved" : "None approved yet"} message="Office ratings come from the OME's office assessment." /></td></tr>
            : list.map((o) => (
              <tr key={o.office}>
                <td className={td}><span className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500"><Building2 className="h-4 w-4" /></span><span><span className="block font-semibold">{o.office}</span><span className="text-xs text-slate-500">{o.code}</span></span></span></td>
                <td className={td}><span className="flex items-center gap-2 font-bold">{o.officeRating.toFixed(2)}<Badge tone="green">{adjectival(o.officeRating)}</Badge></span></td>
                <td className={td}>{o.ipcrAverage.toFixed(2)}</td>
                <td className={td}>{o.rated}</td>
                <td className={td}><Badge tone={o.ipcrAverage <= o.officeRating ? "green" : "red"}>{o.ipcrAverage <= o.officeRating ? "Within" : "Above"}</Badge></td>
                <td className={`${td} text-right`}>{tab === "to" ? <Button size="sm" variant="secondary" onClick={() => setOpen(o)}>Review</Button> : <Badge tone="green">Approved</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Note>Within means the office's IPCR average is not higher than its office rating.</Note>
      <Modal open={!!open} title={open ? `${open.office} office rating` : ""} subtitle={open?.code} onClose={() => setOpen(null)}
        footer={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button onClick={() => { update((d) => { const x = d.officeRatings.find((y) => y.office === open?.office); if (x) x.approved = true; }); setToast(`${open?.office} rating approved`); setOpen(null); }}>Approve rating</Button></>}>
        {open && <dl className="grid grid-cols-2 gap-3 text-sm">
          {[["Office rating", `${open.officeRating.toFixed(2)} · ${adjectival(open.officeRating)}`], ["Average of individuals", open.ipcrAverage.toFixed(2)], ["Employees rated", String(open.rated)], ["Validated by the OHRM", open.validated ? "Yes" : "Not yet"]].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-slate-50 px-3 py-2"><dt className="text-xs text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>))}
        </dl>}
      </Modal>
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
