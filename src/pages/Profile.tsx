// My profile: details come from the campus database (read only in MyPerf).
import { useAuth } from "../store/AuthContext";
import { roleLabel } from "../data";
import { Avatar, Card, Note, PageHeader } from "../components/ui";

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  const rows: [string, string][] = [
    ["Employee ID", user.employeeId], ["Full name", user.name], ["Role in MyPerf", roleLabel[user.role]],
    ["Position", user.subtitle], ["Office", user.office], ["Email", user.email],
  ];
  return (
    <>
      <PageHeader title="My profile" subtitle="Your details come from the campus employee records." />
      <Card>
        <div className="flex items-center gap-4">
          <Avatar initials={user.initials} size="lg" />
          <div><p className="text-lg font-bold text-slate-900">{user.name}</p><p className="text-sm text-slate-500">{user.subtitle}</p></div>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="rounded-lg bg-slate-50 px-4 py-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-0.5 break-words font-semibold text-slate-900">{v}</dd></div>
          ))}
        </dl>
      </Card>
      <Note>To correct your details, contact the OHRM. MyPerf reads them from the campus records.</Note>
    </>
  );
}
