// Forgot password: find the account by employee ID, send a 6-digit code to the campus email
// (…@msunaawan.edu.ph), then set a new password with the code.
// MyPerf has no email server yet (frontend only), so the demo shows the code on screen.
import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { useStore } from "../store/Store";
import { setPassword } from "../store/actions";
import type { User } from "../data/types";
import { Button, Modal } from "./ui";

const DOMAIN = "@msunaawan.edu.ph";
const mask = (email: string) => {
  const [name, dom] = email.split("@");
  return name.split(".").map((p) => (p.length <= 1 ? p : p[0] + "•".repeat(Math.min(p.length - 1, 5)))).join(".") + "@" + dom;
};
const box = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

export function ForgotPassword({ onClose, onDone }: { onClose: () => void; onDone: (empId: string) => void }) {
  const { state, update } = useStore();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [id, setId] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [code, setCode] = useState("");
  const [sentAt, setSentAt] = useState(0);
  const [typed, setTyped] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");

  const send = (u: User) => {
    setCode(String(Math.floor(100000 + Math.random() * 900000)));
    setSentAt(Date.now());
    setTyped("");
  };

  const find = (e: FormEvent) => {
    e.preventDefault(); setErr("");
    const u = state.users.find((x) => x.empId === id.trim());
    if (!u) return setErr("No account uses this employee ID.");
    if (!u.email?.endsWith(DOMAIN)) return setErr("This account has no campus email (…@msunaawan.edu.ph). Ask the OHRM to reset your password.");
    setUser(u); send(u); setStep(2);
  };

  const save = (e: FormEvent) => {
    e.preventDefault(); setErr("");
    if (Date.now() - sentAt > 10 * 60 * 1000) return setErr("The code expired. Press Resend code.");
    if (typed.trim() !== code) return setErr("Wrong code. Check your campus email and try again.");
    if (pw.length < 6) return setErr("Use at least 6 characters for the new password.");
    if (pw !== pw2) return setErr("The two passwords do not match.");
    update((d) => setPassword(d, user!.id, pw));
    setStep(3);
  };

  return (
    <Modal open onClose={onClose} title="Forgot password" width={420}
      sub={step === 1 ? "Step 1 of 2 · Find your account" : step === 2 ? "Step 2 of 2 · Enter the code and a new password" : "Done"}>
      {step === 1 && (
        <form onSubmit={find} className="flex flex-col gap-3" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-800">Employee ID</span>
            <input value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" placeholder="Enter your employee ID" className={box} autoFocus />
          </label>
          <p className="text-xs text-slate-500">We will send a 6-digit code to your campus email ending in <b>{DOMAIN}</b>.</p>
          {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">{err}</p>}
          <div className="flex justify-end gap-2"><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary" disabled={!id}>Send code</Button></div>
        </form>
      )}
      {step === 2 && user && (
        <form onSubmit={save} className="flex flex-col gap-3" noValidate>
          <div className="flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2.5 text-[13px] text-brand-800">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>Code sent to <b>{mask(user.email!)}</b>. It works for 10 minutes.</span>
          </div>
          <p className="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Demo only: MyPerf has no email server yet, so the code is shown here: <b className="tracking-widest">{code}</b>
          </p>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-800">6-digit code</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="••••••" className={`${box} tracking-[0.4em]`} autoFocus />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-800">New password</span>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" placeholder="At least 6 characters" className={box} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-800">Confirm new password</span>
            <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" placeholder="Type it again" className={box} />
          </label>
          {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">{err}</p>}
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => { send(user); setErr(""); }} className="text-xs font-semibold text-brand-600 hover:underline">Resend code</button>
            <div className="flex gap-2"><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">Save password</Button></div>
          </div>
        </form>
      )}
      {step === 3 && user && (
        <div className="flex flex-col gap-4">
          <p className="text-sm">Your password was changed. Log in with employee ID <b>{user.empId}</b> and your new password.</p>
          <div className="flex justify-end"><Button variant="primary" onClick={() => onDone(user.empId)}>Back to log in</Button></div>
        </div>
      )}
    </Modal>
  );
}
