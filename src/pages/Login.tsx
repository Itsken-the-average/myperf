// Login with employee ID and password (FR-AUTH). Mock check only.
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import { Alert, Button, Modal } from "../components/ui";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<{ id?: string; pw?: string }>({});
  const [failed, setFailed] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [unlocked, setUnlocked] = useState(false); // fields stay read-only until clicked, so the browser cannot autofill them

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailed("");
    // 1. Check the form first: empty fields never reach the "server".
    const next: typeof errors = {};
    if (!id.trim()) next.id = "Enter your employee ID.";
    else if (!/^\d{8}$/.test(id.trim())) next.id = "Employee ID has 8 digits, for example 20240001.";
    if (!pw) next.pw = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    // 2. Then "ask the server".
    setLoading(true);
    const ok = await login(id, pw, remember);
    setLoading(false);
    if (ok) navigate("/dashboard", { replace: true });
    else { setFailed("Wrong employee ID or password. Please try again."); setPw(""); }
  }

  const input = (bad?: string) =>
    `min-h-12 w-full rounded-lg border bg-white px-3 text-base outline-none focus:ring-2 ${bad ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-brand-500 focus:ring-brand-100"}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#1f6feb] to-[#1e3a6e] px-4 py-10">
      <main className="w-full max-w-[460px] rounded-2xl bg-white px-6 py-8 shadow-xl sm:px-8">
        <div className="text-center">
          <img src="/msun-logo.png" alt="Mindanao State University at Naawan logo" className="mx-auto h-24 w-24 rounded-full" />
          <h1 className="mt-4 text-3xl font-bold text-slate-900">MyPerf</h1>
          <p className="mt-1 text-sm text-slate-500">Performance and Commitment Review Cascader Platform</p>
        </div>

        <form onSubmit={submit} noValidate autoComplete="off" className="mt-7 space-y-5">
          {failed && <Alert kind="error">{failed}</Alert>}

          <div>
            <label htmlFor="emp" className="mb-1.5 block text-sm font-medium text-slate-800">Employee ID <span className="text-red-600">*</span></label>
            <input id="emp" name="myperf-employee-id" inputMode="numeric" autoComplete="off" readOnly={!unlocked} onFocus={() => setUnlocked(true)} placeholder="Enter your employee ID" value={id}
              onChange={(e) => setId(e.target.value)} aria-invalid={!!errors.id} aria-describedby="emp-err" className={input(errors.id)} />
            {errors.id && <p id="emp-err" className="mt-1 text-xs font-medium text-red-600">{errors.id}</p>}
          </div>

          <div>
            <label htmlFor="pw" className="mb-1.5 block text-sm font-medium text-slate-800">Password <span className="text-red-600">*</span></label>
            <div className="relative">
              <input id="pw" name="myperf-password" type={show ? "text" : "password"} autoComplete="new-password" readOnly={!unlocked} onFocus={() => setUnlocked(true)} placeholder="Enter your password" value={pw}
                onChange={(e) => setPw(e.target.value)} aria-invalid={!!errors.pw} aria-describedby="pw-err" className={`${input(errors.pw)} pr-20`} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1 top-1/2 min-h-10 -translate-y-1/2 rounded-md px-3 text-sm font-medium text-brand-600 hover:bg-brand-50">
                {show ? "Hide" : "Show"}
              </button>
            </div>
            {errors.pw && <p id="pw-err" className="mt-1 text-xs font-medium text-red-600">{errors.pw}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
              Remember me
            </label>
            <button type="button" onClick={() => setForgot(true)} className="min-h-11 text-sm font-medium text-brand-600 hover:underline">Forgot password?</button>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Logging in...</> : "Log in"}
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-500">
          Trouble signing in? Contact your campus ICT support.
        </div>
      </main>

      <Modal open={forgot} title="Reset your password" onClose={() => setForgot(false)} footer={<Button onClick={() => setForgot(false)}>OK</Button>}>
        <p className="text-sm text-slate-600">Password resets are handled by the OHRM. Visit the OHRM office or ask your campus ICT support to reset your MyPerf password.</p>
      </Modal>

    </div>
  );
}
