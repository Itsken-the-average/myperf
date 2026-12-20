// Log in with an employee ID. MyPerf opens the pages for that person's role.
// Sample accounts are listed in README.md (not on this page).
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useStore } from "../store/Store";
import { homeOf } from "../components/Layout";
import { LogoMark } from "../components/Logo";
import { ForgotPassword } from "../components/ForgotPassword";

export default function Login() {
  const { user, login } = useStore();
  const nav = useNavigate();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [tried, setTried] = useState(false);
  const [err, setErr] = useState("");
  const [forgot, setForgot] = useState(false);
  // Browsers fill in saved logins from other sites on the same address (for example localhost).
  // The boxes stay read-only until you click or tap them, so they always start blank.
  const [armed, setArmed] = useState(false);
  const arm = () => setArmed(true);
  if (user) return <Navigate to={homeOf(user.role)} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    setErr("");
    if (!id.trim() || !pw) return;
    const u = login(id, pw, remember);
    if (!u) { setErr("Wrong employee ID or password."); return; }
    nav(homeOf(u.role));
  };

  const field = (bad: boolean) =>
    `h-11 w-full rounded-lg border bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 ${bad ? "border-red-400" : "border-slate-200"}`;

  return (
    <div className="flex min-h-full items-center justify-center bg-[#191970] bg-[url(/login-bg.svg)] bg-cover bg-center px-4 py-10">
      <form onSubmit={submit} noValidate autoComplete="off" className="w-full max-w-[344px] rounded-2xl bg-white px-6 py-6 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark size={68} />
          <h1 className="mt-3 text-[22px] font-extrabold tracking-tight text-slate-900">MyPerf</h1>
          <p className="mt-0.5 whitespace-nowrap text-[10.5px] text-slate-500">Performance and Commitment Review Cascader Platform</p>
        </div>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-xs font-medium text-slate-800">Employee ID <span className="text-red-600">*</span></span>
          <input value={id} onChange={(e) => setId(e.target.value)} inputMode="numeric" name="myperf-employee-id" autoComplete="off" readOnly={!armed} onFocus={arm} onPointerDown={arm} placeholder="Enter your employee ID"
            aria-invalid={tried && !id.trim()} className={field(tried && !id.trim())} />
          {tried && !id.trim() && <span className="mt-1 block text-xs text-red-600">Enter your employee ID.</span>}
        </label>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-xs font-medium text-slate-800">Password <span className="text-red-600">*</span></span>
          <span className="relative block">
            <input type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} name="myperf-password" autoComplete="new-password" readOnly={!armed} onFocus={arm} onPointerDown={arm} placeholder="Enter your password"
              aria-invalid={tried && !pw} className={`${field(tried && !pw)} pr-16`} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-brand-600 hover:underline">{show ? "Hide" : "Show"}</button>
          </span>
          {tried && !pw && <span className="mt-1 block text-xs text-red-600">Enter your password.</span>}
        </label>

        <div className="mb-5 flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-3.5 w-3.5 accent-brand-600" />
            Remember me
          </label>
          <button type="button" onClick={() => setForgot(true)} className="text-xs font-medium text-brand-600 hover:underline">Forgot password?</button>
        </div>

        {err && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">{err}</p>}

        <button type="submit" className="h-10 w-full rounded-lg bg-brand-600 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
          Log in
        </button>

        <div className="mt-5 border-t border-slate-200 pt-4 text-[11px] text-slate-500">Trouble signing in? Contact your campus ICT support.</div>
      </form>
      {forgot && <ForgotPassword onClose={() => setForgot(false)} onDone={(empId) => { setForgot(false); setId(empId); setPw(""); setArmed(true); }} />}
    </div>
  );
}
