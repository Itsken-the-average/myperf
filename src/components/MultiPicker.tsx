// Dropdown with a search box, "Select all" and checkboxes.
// Used for: APCR -> divisions, OPCR -> departments / staff, department task -> faculty.
import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Search } from "lucide-react";
import { Button, useOutside } from "./ui";

export interface PickOption { value: string; label: string; sub?: string }

export function MultiPicker({ options, value, onChange, placeholder = "Not assigned", searchPlaceholder = "Search", allLabel = "All", disabled, width = 260, summary }:
  { options: PickOption[]; value: string[]; onChange: (v: string[]) => void; placeholder?: string; searchPlaceholder?: string; allLabel?: string; disabled?: boolean; width?: number | string;
    /** Short text for the closed box when something is picked (e.g. "4 departments"). Open the dropdown to see the list. */
    summary?: (count: number) => string }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(value);
  const [q, setQ] = useState("");
  const close = () => setOpen(false);
  const ref = useOutside<HTMLDivElement>(open, close);

  const shown = useMemo(() => options.filter((o) => (o.label + " " + (o.sub ?? "")).toLowerCase().includes(q.toLowerCase())), [options, q]);
  const all = options.length > 0 && draft.length === options.length;
  const label = value.length === 0 ? placeholder
    : summary ? summary(value.length)
    : value.length === options.length && options.length > 1 ? `${allLabel} (${value.length})`
    : value.length === 1 ? options.find((o) => o.value === value[0])?.label ?? "1 selected"
    : (() => { const j = value.map((v) => options.find((o) => o.value === v)?.label ?? v).join(", "); return j.length <= 26 ? j : `${value.length} selected`; })();

  const toggle = (v: string) => setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]));
  const box = (on: boolean) => (
    <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-400 bg-white"}`}>
      {on && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );

  return (
    <div className="relative" ref={ref} style={{ width }}>
      <button type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={open}
        onClick={() => { setDraft(value); setQ(""); setOpen((o) => !o); }}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-[13px] font-semibold disabled:bg-slate-50 disabled:text-slate-500
        ${open ? "border-brand-600 ring-2 ring-brand-100" : "border-slate-300"} ${value.length === 0 ? "text-slate-500" : "text-slate-900"}`}>
        <span className="truncate">{label}</span>
        {open ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1.5 w-[300px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl" role="listbox" aria-multiselectable>
          <label className="mb-1 flex h-9 items-center gap-2 rounded-lg border border-slate-300 px-2.5 text-slate-500">
            <Search className="h-4 w-4" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} className="min-w-0 flex-1 text-[13px] text-slate-900 outline-none" />
          </label>
          <button type="button" onClick={() => setDraft(all ? [] : options.map((o) => o.value))}
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-[13px] font-bold hover:bg-slate-50">
            {box(all)} Select all
          </button>
          <div className="my-1 border-t border-slate-100" />
          <div className="max-h-56 overflow-y-auto">
            {shown.map((o) => (
              <button key={o.value} type="button" role="option" aria-selected={draft.includes(o.value)} onClick={() => toggle(o.value)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-slate-50">
                {box(draft.includes(o.value))}
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold">{o.label}</span>
                  {o.sub && <span className="block truncate text-xs text-slate-500">{o.sub}</span>}
                </span>
              </button>
            ))}
            {shown.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No match.</p>}
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-slate-100 px-1 pt-2">
            <span className="text-xs text-slate-500">{draft.length} selected</span>
            <Button size="sm" variant="primary" onClick={() => { onChange(draft); close(); }}>Done</Button>
          </div>
        </div>
      )}
    </div>
  );
}
