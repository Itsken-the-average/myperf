// Shared building blocks: buttons, cards, pills, modal, select, toggle, progress bar…
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ChevronDown, FileText, Search, X, AlertTriangle } from "lucide-react";
import type { FileRef } from "../data/types";

type Variant = "primary" | "secondary" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
  secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  ghost: "text-slate-600 hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({ variant = "secondary", size = "md", className = "", ...p }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" }) {
  const s = size === "sm" ? "h-9 px-3 text-[13px]" : "h-11 px-4 text-sm";
  return (
    <button type="button" {...p}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold outline-none transition
      focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
      ${s} ${variants[variant]} ${className}`} />
  );
}

export function Card({ children, className = "", pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <section className={`rounded-xl border border-slate-200 bg-white ${pad ? "p-5" : ""} ${className}`}>{children}</section>;
}

export function CardTitle({ children, right, sub }: { children: ReactNode; right?: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-bold text-slate-900">{children}</h2>
        {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function PageHeader({ title, sub, right }: { title: string; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-bold leading-tight text-slate-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
    </div>
  );
}

const tones = {
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-brand-50 text-brand-700",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-50 text-red-700",
  gray: "bg-slate-100 text-slate-600",
  dark: "bg-brand-600 text-white",
};
export type Tone = keyof typeof tones;
export function Pill({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Avatar({ initials, size = 36 }: { initials: string; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.33 }} aria-hidden>{initials}</span>
  );
}

export function Progress({ pct, showText = true, tone = "blue" }: { pct: number; showText?: boolean; tone?: "blue" | "green" }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${tone === "green" ? "bg-emerald-500" : "bg-brand-600"}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      {showText && <span className="w-10 text-right text-[13px] font-bold">{pct}%</span>}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder, className = "", label }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string; label?: string }) {
  if (label) return <Field label={label} className={className}><SearchBox value={value} onChange={onChange} placeholder={placeholder} /></Field>;
  return (
    <label className={`flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-slate-500 focus-within:border-brand-500 ${className}`}>
      <Search className="h-4 w-4" aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none" />
    </label>
  );
}

export function Select({ label, value, onChange, options, className = "" }:
  { label?: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-xs font-bold text-slate-600">{label}</span>}
      <span className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-9 text-sm font-semibold text-slate-900 outline-none focus:border-brand-500">
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" aria-hidden />
      </span>
    </label>
  );
}

/** Small 1–5 picker for Q, E, T grades. */
export function ScoreSelect({ value, onChange, disabled, label }: { value: number | null; onChange: (v: number | null) => void; disabled?: boolean; label: string }) {
  return (
    <select aria-label={label} disabled={disabled} value={value ?? ""} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      className="h-9 w-full min-w-12 max-w-16 rounded-md border border-slate-300 bg-white px-1.5 text-sm font-semibold outline-none focus:border-brand-500 disabled:bg-slate-50 disabled:text-slate-500">
      <option value="">—</option>
      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
    </select>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
        className={`relative h-6 w-11 rounded-full transition ${on ? "bg-brand-600" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? "left-[22px]" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

/** A label on top of any control, the same way Select shows its label, so filter rows line up. */
export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-bold text-slate-600">{label}</span>
      {children}
    </div>
  );
}

export function Chips<T extends string>({ items, value, onChange }: { items: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {items.map((it) => (
        <button key={it.key} type="button" role="tab" aria-selected={value === it.key} onClick={() => onChange(it.key)}
          className={`h-10 rounded-full border px-4 text-[13px] font-semibold ${value === it.key ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({ items, value, onChange }: { items: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mb-4 flex gap-1 border-b border-slate-200" role="tablist">
      {items.map((it) => (
        <button key={it.key} type="button" role="tab" aria-selected={value === it.key} onClick={() => onChange(it.key)}
          className={`-mb-px h-11 border-b-2 px-4 text-sm font-semibold ${value === it.key ? "border-brand-600 text-brand-700" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, sub, children, footer, width = 600, center, tone = "info" }:
  { open: boolean; onClose: () => void; title: string; sub?: ReactNode; children: ReactNode; footer?: ReactNode; width?: number;
    /** Warning / confirm style: in the middle of the screen, icon on top, text and buttons centered. */
    center?: boolean; tone?: "info" | "danger" }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  if (center) return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/45 px-4 py-8" onMouseDown={onClose}>
      <div role="alertdialog" aria-modal="true" aria-label={title} className="relative w-full rounded-2xl bg-white px-6 pb-6 pt-7 text-center shadow-2xl" style={{ maxWidth: Math.min(width, 440) }}
        onMouseDown={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-3 top-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
        <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${tone === "danger" ? "bg-red-50 text-red-600" : "bg-brand-50 text-brand-600"}`}>
          <AlertTriangle className="h-6 w-6" aria-hidden />
        </div>
        <h2 className="text-lg font-bold">{title}</h2>
        {sub && <p className="mt-1 text-[13px] text-slate-500">{sub}</p>}
        <div className="mt-3 flex flex-col items-center gap-3 text-sm text-slate-600 [&_*]:text-center">{children}</div>
        {footer && <div className="mt-6 flex justify-center gap-3 [&>button]:min-w-[120px]">{footer}</div>}
      </div>
    </div>
  );
  return (
    <div className="no-print fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/45 px-4 py-12" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full rounded-2xl bg-white shadow-2xl" style={{ maxWidth: width }}
        onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <h2 title={title} className="truncate text-lg font-bold">{title}</h2>
            {sub && <p className="mt-1 text-[13px] text-slate-500">{sub}</p>}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function FileChip({ file, onClick, note }: { file: FileRef; onClick?: () => void; note?: string }) {
  return (
    <button type="button" onClick={onClick} title={file.name}
      className="inline-flex max-w-[220px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:border-brand-500 hover:text-brand-700">
      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="truncate">{file.name}</span>
      {note && <span className="shrink-0 text-slate-400">· {note}</span>}
    </button>
  );
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      {icon && <div className="text-slate-400">{icon}</div>}
      <p className="font-semibold text-slate-800">{title}</p>
      {text && <p className="max-w-md text-sm text-slate-500">{text}</p>}
      {action}
    </div>
  );
}

/** Closes a floating panel when the user clicks outside it. */
export function useOutside<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, onClose]);
  return ref;
}

/** A button that opens a small menu. The menu floats above everything (it is never cut off by a
 *  scrolling box) and opens upward when there is no room below. */
export function Menu({ button, children, align = "right" }: { button: (open: boolean, toggle: () => void) => ReactNode; children: (close: () => void) => ReactNode; align?: "left" | "right" }) {
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const close = () => setPos(null);
  useEffect(() => {
    if (!pos) return;
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!wrap.current?.contains(t) && !box.current?.contains(t)) close();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    // keep the menu next to its button when the page or a box scrolls
    const move = (e: Event) => { if (!box.current?.contains(e.target as Node)) setPos(place()); };
    document.addEventListener("mousedown", down);
    window.addEventListener("resize", move);
    window.addEventListener("scroll", move, true);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      window.removeEventListener("resize", move);
      window.removeEventListener("scroll", move, true);
      window.removeEventListener("keydown", key);
    };
  }, [!!pos]);
  const place = () => {
    const r = wrap.current!.getBoundingClientRect();
    const W = 288;
    const left = Math.max(8, Math.min(align === "right" ? r.right - W : r.left, window.innerWidth - W - 8));
    return window.innerHeight - r.bottom < 200 && r.top > 200 ? { bottom: window.innerHeight - r.top + 8, left } : { top: r.bottom + 8, left };
  };
  const toggle = () => (pos ? close() : setPos(place()));
  return (
    <div className="relative" ref={wrap}>
      {button(!!pos, toggle)}
      {pos && createPortal(
        <div ref={box} className="fixed z-[60] w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl" style={pos} role="menu">
          {children(close)}
        </div>, document.body)}
    </div>
  );
}

export function MenuItem({ icon, title, sub, onClick }: { icon?: ReactNode; title: string; sub?: string; onClick: () => void }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-slate-50">
      {icon && <span className="mt-0.5 text-slate-500">{icon}</span>}
      <span>
        <span className="block text-[13px] font-semibold text-slate-900">{title}</span>
        {sub && <span className="block text-xs text-slate-500">{sub}</span>}
      </span>
    </button>
  );
}

/** Table styles used everywhere. */
export const th = "border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-slate-600";
export const td = "border-b border-slate-100 px-4 py-3 align-middle text-[13px]";

export function TableWrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`overflow-x-auto rounded-xl border border-slate-200 bg-white ${className}`}>{children}</div>;
}

export function Stat({ label, value, sub, children }: { label: string; value: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <Card className="flex-1 basis-48">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="mt-1.5 text-[26px] font-bold leading-tight">{value}</div>
      {children}
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </Card>
  );
}

/** Same column widths for every table on a page, so the columns line up from section to section.
 *  Use with <table className="w-full table-fixed">. Widths are percents. */
export function Cols({ w }: { w: number[] }) {
  return <colgroup>{w.map((x, i) => <col key={i} style={{ width: `${x}%` }} />)}</colgroup>;
}

/** One status line instead of several pills: shows each step and where the form is now. */
export function Steps({ steps }: { steps: { label: string; done: boolean; date?: string }[] }) {
  const current = steps.findIndex((s) => !s.done);
  return (
    <ol className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs" aria-label="Status">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-1">
          {i > 0 && <span className={`mx-1 h-px w-4 ${s.done ? "bg-brand-600" : "bg-slate-300"}`} aria-hidden />}
          <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-full text-[10px] font-bold ${s.done ? "bg-brand-600 text-white" : i === current ? "border-2 border-brand-600 text-brand-700" : "border border-slate-300 text-slate-400"}`}>
            {s.done ? "✓" : i + 1}
          </span>
          <span className={`whitespace-nowrap font-semibold ${s.done ? "text-slate-800" : i === current ? "text-brand-700" : "text-slate-400"}`}>
            {s.label}{s.date ? <span className="font-normal text-slate-500"> · {s.date}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
