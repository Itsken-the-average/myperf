// Shared UI pieces that match the Figma screens: buttons, cards, pill tabs,
// search box, badges, avatars, tables, dialogs, and the Loading / Empty /
// Error states used on every page.
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Info, Loader2, Search, X } from "lucide-react";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "link";

const btn: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 focus-visible:bg-brand-700 shadow-sm",
  secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:bg-slate-50 dark:bg-[rgb(255_255_255/0.045)] dark:hover:bg-[rgb(255_255_255/0.08)]",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:bg-red-700",
  ghost: "text-slate-600 hover:bg-slate-100 focus-visible:bg-slate-100",
  link: "text-brand-600 hover:underline focus-visible:underline px-1",
};

export function Button({ variant = "primary", size = "md", className = "", ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" }) {
  const h = size === "sm" ? "min-h-10 px-3 text-sm" : "min-h-12 px-4 text-sm";
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold outline-none transition
        focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-50 ${variant === "link" ? "min-h-10 text-sm" : h} ${btn[variant]} ${className}`}
    />
  );
}

export function Card({ children, className = "", pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <section className={`rounded-xl border border-slate-200 bg-white ${pad ? "p-4 md:p-5" : ""} ${className}`}>{children}</section>;
}

export function PageHeader({ title, subtitle, actions, back }: {
  title: string; subtitle?: string; actions?: ReactNode; back?: { to: string; label: string };
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-1 inline-flex min-h-8 items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
            <ChevronLeft className="h-4 w-4" aria-hidden /> {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-bold text-slate-900 md:text-[1.75rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const tones = {
  green: "bg-emerald-50 text-emerald-700",
  yellow: "bg-amber-100 text-amber-800",
  red: "bg-red-50 text-red-700",
  blue: "bg-brand-50 text-brand-600",
  gray: "bg-slate-100 text-slate-600",
};
export type Tone = keyof typeof tones;

export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Avatar({ initials, size = "md" }: { initials: string; size?: "md" | "lg" }) {
  const s = size === "lg" ? "h-14 w-14 text-lg" : "h-9 w-9 text-xs";
  return <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-600 ${s}`} aria-hidden>{initials}</span>;
}

/** Pill tabs with counts, e.g. "To rate 6 | Sent to the OHRM 12". */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { key: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {tabs.map((t) => {
        const on = t.key === value;
        return (
          <button key={t.key} role="tab" aria-selected={on} type="button" onClick={() => onChange(t.key)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold outline-none transition
              focus-visible:ring-2 focus-visible:ring-brand-500 ${on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:bg-[rgb(255_255_255/0.045)] dark:hover:bg-[rgb(255_255_255/0.08)]"}`}>
            {t.label}
            {t.count !== undefined && <span className={on ? "text-white/90" : "text-slate-500"}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search name or ID" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="relative block w-full md:w-64">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
    </label>
  );
}

export function Select({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: string[]; label: string }) {
  return (
    <label className="block w-full md:w-48">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

/** Toolbar row above a table: tabs on the left, filters on the right. */
export function Toolbar({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>{left}</div>
      {right && <div className="flex flex-col gap-2 sm:flex-row">{right}</div>}
    </div>
  );
}

/** Table wrapper: scrolls sideways INSIDE the card on small screens, never the whole page. */
export function TableCard({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <Card pad={false} className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">{children}</table>
      </div>
      {footer}
    </Card>
  );
}

export const th = "px-4 py-3 text-xs font-semibold text-slate-500 whitespace-nowrap";
export const td = "px-4 py-3 align-middle";

export function Pager({ shown, total }: { shown: number; total: number }) {
  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
      <span>Showing {shown === 0 ? 0 : 1} to {shown} of {total}</span>
      <div className="flex gap-2">
        <button type="button" disabled aria-label="Previous page" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" disabled={shown >= total} aria-label="Next page" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-50"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="mt-3 flex items-start gap-2 text-xs text-slate-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />{children}</p>;
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-20 text-slate-500">
      <Loader2 className="h-8 w-8 animate-spin text-brand-600" aria-hidden />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-14 text-center">
      <Inbox className="h-10 w-10 text-slate-300" aria-hidden />
      <p className="font-semibold text-slate-700">{title}</p>
      <p className="max-w-sm text-sm text-slate-500">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-2 px-4 py-14 text-center">
      <AlertTriangle className="h-10 w-10 text-red-400" aria-hidden />
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="max-w-sm text-sm text-slate-500">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Alert({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  const c = kind === "error" ? "border-red-200 bg-red-50 text-red-700" : kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-sky-200 bg-sky-50 text-sky-800";
  return <div role={kind === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${c}`}>{children}</div>;
}

/** Dialog box. Closes with Esc or the X button. */
export function Modal({ open, title, subtitle, onClose, children, footer, wide }: {
  open: boolean; title: string; subtitle?: string; onClose: () => void; children?: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}>
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-6 py-4">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-6 py-4 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Yes", cancelLabel = "No", danger, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel}
      footer={<><Button variant="secondary" onClick={onCancel}>{cancelLabel}</Button><Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button></>}>
      <p className="text-sm text-slate-600">{message}</p>
    </Modal>
  );
}

export function Field({ label, required, error, children, hint }: { label: string; required?: boolean; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-800">{label} {required && <span className="text-red-600">*</span>}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export const inputCls = "min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-base outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-50";

/** Small floating message after an action, e.g. "Sent to your Dean". */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <div role="status" className="fixed bottom-4 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl bg-[#0f172a] px-4 py-3 text-sm font-medium text-white shadow-lg ring-1 ring-white/10">
      {message}
    </div>
  );
}

/** Big date card used on dashboards ("July 31, 2026 · 6 days left"). */
export function DateCard({ title, date, left, note, action }: { title: string; date: string; left: string; note: string; action?: ReactNode }) {
  return (
    <Card>
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-3 text-2xl font-bold text-brand-600 md:text-[1.75rem]">{date}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
        <span className="font-semibold text-slate-800">{left}</span>
        <span className="text-xs text-slate-500">{note}</span>
      </div>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

/** Progress card with a stacked bar and a legend (e.g. "Office A IPCRs"). */
export function ProgressCard({ title, subtitle, parts, action }: {
  title: string; subtitle: string; parts: { label: string; value: number; color: string }[]; action?: ReactNode;
}) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <Card>
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="text-xs text-slate-500">{subtitle}</p>
      <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        {parts.map((p) => <span key={p.label} style={{ width: `${(p.value / total) * 100}%` }} className={p.color} />)}
      </div>
      <ul className="mt-4 space-y-2.5 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-600"><span className={`h-2.5 w-2.5 rounded-sm ${p.color}`} />{p.label}</span>
            <span className="font-semibold text-slate-900">{p.value}</span>
          </li>
        ))}
      </ul>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}
