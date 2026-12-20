// "Form | Excel" switch and the "Print / Download" menu used on every APCR, OPCR and IPCR.
import { FileSpreadsheet, FileText, Printer, ChevronDown, Table2, LayoutList } from "lucide-react";
import { Menu, MenuItem } from "./ui";

export function ViewSwitch({ view, onChange }: { view: "form" | "excel"; onChange: (v: "form" | "excel") => void }) {
  const b = (k: "form" | "excel", label: string, Icon: typeof Table2) => (
    <button type="button" aria-pressed={view === k} onClick={() => onChange(k)}
      className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] font-semibold ${view === k ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-slate-100"}`}>
      <Icon className="h-4 w-4" /> {label}
    </button>
  );
  return <div className="no-print inline-flex rounded-lg border border-slate-300 bg-white p-0.5">{b("form", "Form view", LayoutList)}{b("excel", "Excel view", Table2)}</div>;
}

export function PrintMenu({ form, onExcel }: { form: string; onExcel: () => void }) {
  return (
    <div className="no-print">
      <Menu button={(open, toggle) => (
        <button type="button" onClick={toggle} aria-expanded={open}
          className={`inline-flex h-10 items-center gap-2 rounded-lg border bg-white px-3.5 text-[13px] font-semibold ${open ? "border-brand-600 ring-2 ring-brand-100" : "border-slate-300"}`}>
          <Printer className="h-4 w-4" /> Print / Download <ChevronDown className="h-4 w-4" />
        </button>
      )}>
        {(close) => (
          <>
            <MenuItem icon={<Printer className="h-4 w-4" />} title="Print" onClick={() => { close(); setTimeout(() => window.print(), 50); }} />
            <MenuItem icon={<FileText className="h-4 w-4" />} title="Download as PDF" onClick={() => { close(); setTimeout(() => window.print(), 50); }} />
            <MenuItem icon={<FileSpreadsheet className="h-4 w-4" />} title="Download as Excel (.xlsx)" onClick={() => { close(); onExcel(); }} />
          </>
        )}
      </Menu>
    </div>
  );
}
