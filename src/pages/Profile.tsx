// My profile: every user can see their account details and change their password.
import { useState, type FormEvent } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { useMe, useStore } from "../store/Store";
import { setPassword } from "../store/actions";
import { deptByCode, officeByCode } from "../store/selectors";
import { Avatar, Button, Card, PageHeader } from "../components/ui";

const ROLE: Record<string, string> = {
  ohrm: "OHRM (Administrator)", ome: "OME", dean: "Dean", head: "Head of Office", chair: "Chairperson", employee: "Employee", ovcaa: "OVCAA",
};
const box = "h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

export default function Profile() {
  const me = useMe();
  const { state, update, toast } = useStore();
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const office = me.office ? officeByCode(state, me.office) : undefined;
  const dept = me.dept ? deptByCode(state, me.dept) : undefined;

  const save = (e: FormEvent) => {
    e.preventDefault(); setErr(""); setDone(false);
    if (cur !== me.password) return setErr("Your current password is wrong.");
    if (pw.length < 6) return setErr("Use at least 6 characters for the new password.");
    if (pw === cur) return setErr("The new password must be different from the current one.");
    if (pw !== pw2) return setErr("The two new passwords do not match.");
    update((d) => setPassword(d, me.id, pw));
    setCur(""); setPw(""); setPw2(""); setDone(true);
    toast("Password changed.");
  };

  const rows: [string, string][] = [
    ["Employee ID", me.empId],
    ["User type", ROLE[me.role] ?? me.role],
    ["Position", me.position],
    ["Office", office ? `${office.code} · ${office.name}` : me.office ?? "—"],
    ...(dept ? [["Department", `${dept.code} · ${dept.name}`] as [string, string]] : []),
    ["Campus email", me.email ?? "—"],
  ];

  return (
    <>
      <PageHeader title="My profile" sub="Your MyPerf account" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card>
          <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
            <Avatar initials={me.initials} size={56} />
            <div className="min-w-0">
              <div className="truncate text-lg font-bold">{me.name}</div>
              <div className="truncate text-sm text-slate-500">{me.position}{me.dept ? ` · ${me.dept}` : me.office ? ` · ${me.office}` : ""}</div>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-[130px_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-slate-500">{k}</dt>
                <dd className="truncate font-medium" title={v}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-xs text-slate-500">To change your name, office or user type, ask the OHRM.</p>
        </Card>

        <Card className="h-fit">
          <h2 className="mb-4 flex items-center gap-2 font-bold"><KeyRound className="h-4 w-4 text-brand-600" /> Change password</h2>
          <form onSubmit={save} className="flex flex-col gap-3" noValidate>
            <label className="flex flex-col gap-1.5"><span className="text-xs font-bold text-slate-600">Current password</span>
              <input type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" className={box} /></label>
            <label className="flex flex-col gap-1.5"><span className="text-xs font-bold text-slate-600">New password</span>
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" placeholder="At least 6 characters" className={box} /></label>
            <label className="flex flex-col gap-1.5"><span className="text-xs font-bold text-slate-600">Confirm new password</span>
              <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" placeholder="Type it again" className={box} /></label>
            {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">{err}</p>}
            {done && <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800" role="status"><CheckCircle2 className="h-4 w-4" /> Password changed.</p>}
            <Button type="submit" variant="primary" disabled={!cur || !pw || !pw2}>Save new password</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
