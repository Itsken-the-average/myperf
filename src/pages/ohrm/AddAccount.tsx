// Add account: OHRM types an employee ID, MyPerf finds the employee in the campus HR list,
// then OHRM picks the user type and adds the account. The first password is the employee ID.
import { useState, type FormEvent } from "react";
import { CheckCircle2, Search, UserPlus } from "lucide-react";
import { useStore } from "../../store/Store";
import { addAccount } from "../../store/actions";
import type { DirEntry, Role } from "../../data/types";
import { Avatar, Button, Card, Cols, Field, PageHeader, Pill, SearchBox, Select, TableWrap, td, th } from "../../components/ui";

const ROLES: { value: Role; label: string }[] = [
  { value: "employee", label: "Employee (faculty / staff)" },
  { value: "chair", label: "Chairperson" },
  { value: "dean", label: "Dean (college)" },
  { value: "head", label: "Head of Office" },
  { value: "ome", label: "OME" },
  { value: "ovcaa", label: "OVCAA" },
];
const roleLabel = (r: Role) => (r === "ohrm" ? "OHRM" : ROLES.find((x) => x.value === r)?.label.replace(/ \(.*\)$/, "") ?? r);

export default function AddAccount() {
  const { state, update, toast } = useStore();
  const [id, setId] = useState("");
  const [found, setFound] = useState<DirEntry | null>(null);
  const [msg, setMsg] = useState<{ tone: "red" | "amber"; text: string } | null>(null);
  const [role, setRole] = useState<Role>("employee");
  const [office, setOffice] = useState("");
  const [dept, setDept] = useState("");
  const [added, setAdded] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const find = (e: FormEvent) => {
    e.preventDefault();
    setFound(null); setMsg(null); setAdded(null);
    const key = id.trim();
    if (!/^\d{8}$/.test(key)) { setMsg({ tone: "red", text: "Type the 8-digit employee ID, for example 20240031." }); return; }
    const has = state.users.find((u) => u.empId === key);
    if (has) { setMsg({ tone: "amber", text: `${has.name} already has a MyPerf account (${roleLabel(has.role)}, ${has.office}).` }); return; }
    const hit = state.directory.find((x) => x.empId === key);
    if (!hit) { setMsg({ tone: "red", text: `No employee with ID ${key} was found in the campus HR list.` }); return; }
    setFound(hit); setRole("employee"); setOffice(hit.office); setDept(hit.dept ?? "");
  };

  const college = state.offices.find((o) => o.code === office)?.kind === "college";
  const needDept = college && (role === "employee" || role === "chair");
  const depts = state.depts.filter((d) => d.office === office);
  const fixedOffice = role === "ome" ? "OME" : role === "ovcaa" ? "OVCAA" : office;
  const canAdd = !!found && !!fixedOffice && (!needDept || !!dept);

  const add = () => {
    if (!found) return;
    update((d) => addAccount(d, found, role, fixedOffice, needDept ? dept : undefined));
    setAdded(`${found.name} can now log in with employee ID ${found.empId}. The first password is the employee ID.`);
    toast(`Account added for ${found.name}.`);
    setFound(null); setId("");
  };

  const list = state.users.filter((u) => (u.name + " " + u.empId + " " + (u.office ?? "")).toLowerCase().includes(q.toLowerCase()));

  const [typeFilter, setTypeFilter] = useState<"all" | Role>("all");
  const listed = list.filter((u) => typeFilter === "all" || u.role === typeFilter);

  return (
    <>
      <PageHeader title="Add account" sub="Find an employee by ID, choose the user type, then add the account." />

      {/* Step 1 + 2: find, then set up */}
      <Card className="mb-6">
        <form onSubmit={find} className="flex flex-wrap items-end gap-3" noValidate>
          <label className="flex w-full max-w-xs flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-600">1. Employee ID</span>
            <input value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" placeholder="e.g. 20240031"
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-500" aria-describedby="find-msg" />
          </label>
          <Button type="submit" variant="primary"><Search className="h-4 w-4" /> Find employee</Button>
          <span className="pb-2.5 text-xs text-slate-500">Sample IDs without an account: 20240031 to 20240036</span>
        </form>

        <div id="find-msg" aria-live="polite">
          {msg && <p className={`mt-4 rounded-lg px-3 py-2.5 text-[13px] ${msg.tone === "red" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-900"}`}>{msg.text}</p>}
          {added && <p className="mt-4 flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-[13px] text-emerald-900"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{added}</p>}
        </div>

        {found && (
          <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
            <div>
              <div className="mb-2 text-xs font-bold text-slate-600">Employee found</div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2"><div className="truncate text-[15px] font-bold">{found.name}</div><Pill tone="green">Found</Pill></div>
                <dl className="mt-3 grid grid-cols-[100px_minmax(0,1fr)] gap-y-1.5 text-[13px]">
                  <dt className="text-slate-500">Employee ID</dt><dd>{found.empId}</dd>
                  <dt className="text-slate-500">Position</dt><dd>{found.position}</dd>
                  <dt className="text-slate-500">Office</dt><dd>{found.office}{found.dept ? ` · ${found.dept}` : ""}</dd>
                  <dt className="text-slate-500">Email</dt><dd className="truncate" title={found.email}>{found.email}</dd>
                </dl>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="text-xs font-bold text-slate-600">2. Account setup</div>
              <Select label="User type" value={role} onChange={(v) => setRole(v as Role)} options={ROLES} />
              {role !== "ome" && role !== "ovcaa" && (
                <Select label="Office" value={office} onChange={(v) => { setOffice(v); setDept(""); }}
                  options={[{ value: "", label: "Choose an office" }, ...state.offices.map((o) => ({ value: o.code, label: `${o.code} · ${o.name}` }))]} />
              )}
              {needDept && (
                <Select label="Department" value={dept} onChange={setDept}
                  options={[{ value: "", label: depts.length ? "Choose a department" : "No departments in this college" }, ...depts.map((d) => ({ value: d.code, label: `${d.code} · ${d.name}` }))]} />
              )}
              <div className="mt-1 flex justify-end gap-2">
                <Button onClick={() => { setFound(null); setId(""); }}>Cancel</Button>
                <Button variant="primary" disabled={!canAdd} onClick={add}><UserPlus className="h-4 w-4" /> Add account</Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* All accounts */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-[15px] font-bold">Accounts <span className="font-normal text-slate-500">({listed.length})</span></h2>
        <div className="flex flex-wrap items-end gap-3">
          <Select label="User type" value={typeFilter} onChange={(v) => setTypeFilter(v as "all" | Role)} className="w-48"
            options={[{ value: "all", label: "All user types" }, { value: "ohrm", label: "OHRM" }, ...ROLES.map((r) => ({ value: r.value, label: r.label.replace(/ \(.*\)$/, "") }))]} />
          <Field label="Search" className="w-60"><SearchBox value={q} onChange={setQ} placeholder="Name, ID or office" /></Field>
        </div>
      </div>
      <TableWrap>
        <table className="w-full min-w-[720px] table-fixed">
          <Cols w={[28, 14, 18, 16, 24]} />
          <thead><tr><th className={th}>Name</th><th className={th}>Employee ID</th><th className={th}>User type</th><th className={th}>Office</th><th className={th}>Campus email</th></tr></thead>
          <tbody>
            {listed.map((u) => (
              <tr key={u.id}>
                <td className={td}><div className="flex items-center gap-2.5"><Avatar initials={u.initials} size={30} /><span className="truncate font-semibold">{u.name}</span></div></td>
                <td className={td}>{u.empId}</td>
                <td className={td}>{roleLabel(u.role)}</td>
                <td className={td}>{u.office}{u.dept ? ` · ${u.dept}` : ""}</td>
                <td className={`${td} truncate text-slate-600`} title={u.email}>{u.email}</td>
              </tr>
            ))}
            {listed.length === 0 && <tr><td colSpan={5} className={`${td} text-center text-slate-500`}>No accounts match.</td></tr>}
          </tbody>
        </table>
      </TableWrap>
    </>
  );
}
