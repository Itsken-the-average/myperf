// Top Performers: the PMT validates the list from the OHRM; the Chancellor approves it (PRAISE awards).
import { useState } from "react";
import { useStore, pushNotice } from "../../store/AppStore";
import { performers } from "../../data";
import { adjectival } from "../../lib/rating";
import { Alert, Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, LoadingState, Note, PageHeader, TableCard, Tabs, Toast, td, th } from "../../components/ui";
import { useLoading } from "../../lib/useLoading";

export default function TopPerformers({ who }: { who: "PMT" | "Chancellor" }) {
  const { state, update } = useStore();
  const loading = useLoading();
  const [tab, setTab] = useState<"t" | "n">("t");
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState("");
  const list = performers.filter((p) => p.teaching === (tab === "t"));
  const key = (p: { name: string }) => p.name;
  const validated = state.pmtValidated.length;
  const isPmt = who === "PMT";
  const sent = state.topSentToChancellor;

  if (!loading && !isPmt && !sent) {
    return (<><PageHeader title="Top Performers" subtitle="Approve the list the PMT validated for the PRAISE awards." />
      <Card><EmptyState title="No list to approve yet" message="The PMT has not sent the top performers list. You will get a notification when it arrives." /></Card></>);
  }

  return (
    <>
      <PageHeader title="Top Performers"
        subtitle={isPmt ? "Validate the list the OHRM sent, then send it to the University Chancellor by March 15, 2027." : "Approve the list the PMT validated for the PRAISE awards."}
        actions={isPmt
          ? <Button disabled={validated < performers.length || sent} onClick={() => setConfirm(true)}>{sent ? "Sent to the Chancellor" : "Send to the Chancellor"}</Button>
          : <><Button variant="secondary" onClick={() => window.print()}>Print</Button><Button disabled={state.topApproved} onClick={() => setConfirm(true)}>{state.topApproved ? "Approved" : "Approve list"}</Button></>} />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-semibold text-slate-900">First semester · July to December 2026</p><p className="text-xs text-slate-500">{isPmt ? "Sent by the OHRM on February 10, 2027 · from the 4 validated offices · ranked by final rating" : "From the 4 validated offices · ranked by final rating"}</p></div>
              {isPmt ? <span className="flex items-center gap-3 text-sm font-semibold">{validated} of {performers.length} validated<span className="h-2 w-32 overflow-hidden rounded-full bg-slate-100"><span className="block h-full bg-brand-600" style={{ width: `${(validated / performers.length) * 100}%` }} /></span></span>
                : <Badge tone={state.topApproved ? "green" : "yellow"}>{state.topApproved ? "Approved" : "To approve"}</Badge>}
            </div>
            {!isPmt && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">PMT remarks: "Validated by the PMT. No Outstanding ratings this semester."</p>}
          </Card>
          {state.topApproved && !isPmt && <Alert kind="success">List approved. The OHRM can now prepare the PRAISE awards.</Alert>}
          <Tabs value={tab} onChange={setTab} tabs={[{ key: "t", label: "Teaching", count: performers.filter((p) => p.teaching).length }, { key: "n", label: "Non-teaching", count: performers.filter((p) => !p.teaching).length }]} />
          <TableCard>
            <thead className="border-b border-slate-200"><tr>{isPmt && <th className={th}><span className="sr-only">Validate</span></th>}<th className={th}>Rank</th><th className={th}>Employee</th><th className={th}>Office</th><th className={th}>Position</th><th className={th}>Final rating</th><th className={`${th} text-right`}>Adjectival</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((p) => (
                <tr key={p.name}>
                  {isPmt && <td className={td}><input type="checkbox" aria-label={`Validate ${p.name}`} className="h-5 w-5" disabled={sent} checked={state.pmtValidated.includes(key(p))}
                    onChange={(e) => update((d) => { d.pmtValidated = e.target.checked ? [...d.pmtValidated, key(p)] : d.pmtValidated.filter((x) => x !== key(p)); })} /></td>}
                  <td className={td}><span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${p.rank === 1 ? "bg-amber-100 text-amber-800" : p.rank === 3 ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-700"}`}>{p.rank}</span></td>
                  <td className={td}><span className="flex flex-wrap items-center gap-2"><Avatar initials={p.initials} /><span className="font-semibold">{p.name}</span>{p.late && <Badge tone="blue">Late reason accepted</Badge>}</span></td>
                  <td className={td}>{p.office}</td>
                  <td className={td}>{p.position}</td>
                  <td className={`${td} font-semibold`}>{p.rating.toFixed(2)}</td>
                  <td className={`${td} text-right`}><Badge tone="green">{adjectival(p.rating)}</Badge></td>
                </tr>
              ))}
            </tbody>
          </TableCard>
          <Note>{isPmt ? "Check each name against the validated office ratings. Late submitters are listed only if the OHRM accepted their reason." : "Approving lets the OHRM prepare the PRAISE awards for everyone on this list."}</Note>
        </div>
      )}
      <ConfirmDialog open={confirm} title={isPmt ? "Send to the Chancellor?" : "Approve the list?"} confirmLabel="Yes" cancelLabel="Cancel"
        message={isPmt ? "The University Chancellor will approve the validated list." : `${performers.length} employees will be listed for the PRAISE awards.`}
        onCancel={() => setConfirm(false)} onConfirm={() => {
          update((d) => { if (isPmt) { d.topSentToChancellor = true; pushNotice(d, "Chancellor", "The PMT sent the top performers list", `${performers.length} names · for the PRAISE awards`, "trophy"); } else d.topApproved = true; });
          setConfirm(false); setToast(isPmt ? "Sent to the Chancellor" : "List approved");
        }} />
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
