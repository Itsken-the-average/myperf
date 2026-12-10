// Faculty / Employee dashboard: the six IPCR steps and what to do next.
import { Link } from "react-router-dom";
import { Check, ClipboardList, FileText, Hand, Award, Send, Star } from "lucide-react";
import { useStore } from "../../store/AppStore";
import { useAuth } from "../../store/AuthContext";
import { PERIOD } from "../../data";
import { Badge, Card, LoadingState, PageHeader } from "../../components/ui";
import { adjectival, finalRating } from "../../lib/rating";
import { useLoading } from "../../lib/useLoading";

export function useFacultySteps() {
  const { state } = useStore();
  const s = state.ipcrStatus;
  const allDone = state.ipcrRows.every((r) => r.result !== null && r.self.q !== null);
  const agreed = !["For your review", "Change requested"].includes(s);
  const submitted = ["Submitted", "Sent to the OHRM", "Validated", "Released"].includes(s);
  const released = s === "Released";
  type St = "done" | "current" | "todo";
  const steps: { label: string; icon: typeof FileText; state: St; note: string }[] = [
    { label: "Read the OPCR", icon: FileText, state: "done", note: "Done" },
    { label: "Choose a task", icon: Hand, state: "done", note: "Done" },
    { label: "Agree to IPCR", icon: ClipboardList, state: agreed ? "done" : "current", note: agreed ? "Done" : s === "Change requested" ? "Waiting for Dean" : "Ready" },
    { label: "Encode results", icon: Award, state: submitted || (agreed && allDone) ? "done" : agreed ? "current" : "todo", note: submitted || (agreed && allDone) ? "Done" : agreed ? "In progress" : "Not yet" },
    { label: "Submit IPCR", icon: Send, state: submitted ? "done" : agreed && allDone ? "current" : "todo", note: submitted ? "Done" : agreed && allDone ? "Ready" : "Not yet" },
    { label: "See your rating", icon: Star, state: released ? "done" : "todo", note: released ? "Released" : submitted ? "Waiting" : "Not yet" },
  ];
  return steps;
}

export default function FacultyDashboard() {
  const { state } = useStore();
  const { user } = useAuth();
  const steps = useFacultySteps();
  const loading = useLoading();
  const s = state.ipcrStatus;
  const rating = finalRating(state.ipcrRows, (i) => state.ipcrRows[i].dean);
  const done = state.ipcrRows.filter((r) => r.result !== null && r.self.q !== null).length;

  const main = (() => {
    if (s === "Released") return { title: "Your rating is out", body: `Final average rating ${rating.toFixed(2)} · ${adjectival(rating)}. Your Dean rated it and the OHRM released it.`, to: "/my-rating", cta: "View my rating" };
    if (["Submitted", "Sent to the OHRM", "Validated"].includes(s)) return { title: "Your IPCR is submitted", body: s === "Submitted" ? "Your Dean will rate it next (Q, E, T)." : "Your Dean finished rating. You can see it once the OHRM releases it.", to: "/my-ipcr", cta: "View my IPCR" };
    if (s === "Agreed") return { title: "Encode your accomplishments", body: `${done} of ${state.ipcrRows.length} rows done. Add your result and self-rating for each target, then submit your IPCR.`, to: "/accomplishments", cta: "Open accomplishments" };
    if (s === "Change requested") return { title: "Waiting for your Dean", body: "You asked your Dean to change a target. You can agree to your IPCR once your Dean answers.", to: "/my-ipcr", cta: "View my IPCR" };
    return { title: "Your IPCR is ready for review", body: "Your Dean prepared your targets from the Office A OPCR. Check them, then agree or ask for a change.", to: "/my-ipcr", cta: "Review my IPCR" };
  })();

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome, ${user?.name.split(" ")[0]}. Here is where your IPCR stands.`} />
      {loading ? <LoadingState /> : (
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-900">Your IPCR steps</h2>
              <span className="text-xs text-slate-500">{PERIOD}</span>
            </div>
            <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {steps.map((st) => (
                <li key={st.label} className={`flex items-center gap-3 rounded-lg border px-3 py-3 ${st.state === "current" ? "border-brand-500 bg-brand-50" : "border-slate-200"}`}>
                  <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${st.state === "done" ? "bg-emerald-50 text-emerald-600" : st.state === "current" ? "bg-white text-brand-600" : "bg-slate-50 text-slate-400"}`}>
                    {st.state === "done" ? <Check className="h-4 w-4" /> : <st.icon className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-sm font-semibold ${st.state === "todo" ? "text-slate-500" : "text-slate-900"}`}>{st.label}</span>
                    <span className={`block text-xs ${st.state === "current" ? "text-brand-600" : "text-slate-500"}`}>{st.note}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><FileText className="h-5 w-5" /></span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{main.title}</h2>
                  {s === "Released" && <div className="mt-1"><Badge tone="green">{adjectival(rating)}</Badge></div>}
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600">{main.body}</p>
              <Link to={main.to} className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">{main.cta}</Link>
            </Card>
            <Card>
              <h2 className="font-semibold text-slate-900">Key dates</h2>
              <ol className="mt-4 space-y-4 text-sm">
                {[
                  { t: "OPCR approved", d: "July 15, 2026", done: true },
                  { t: "Agree to your IPCR", d: "July 31, 2026", done: !["For your review", "Change requested"].includes(s) },
                  { t: "IPCR deadline (set by the OHRM)", d: state.deadlines.ipcrPosted && state.deadlines.ipcrDate ? state.deadlines.ipcrDate : "January 10, 2027", done: ["Submitted", "Sent to the OHRM", "Validated", "Released"].includes(s) },
                ].map((k) => (
                  <li key={k.t} className="flex gap-3">
                    <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${k.done ? "border-emerald-500 bg-emerald-50 text-emerald-600" : "border-slate-300"}`}>{k.done && <Check className="h-3 w-3" />}</span>
                    <span><span className="block font-semibold text-slate-900">{k.t}</span><span className="text-xs text-slate-500">{k.d}</span></span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
