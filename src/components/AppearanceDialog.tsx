// Appearance: choose Light or Dark mode. The change shows right away.
import { Check, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "../store/ThemeContext";
import { Button, Modal } from "./ui";

const options: { key: Theme; label: string; note: string; icon: typeof Sun }[] = [
  { key: "light", label: "Light mode", note: "White background, dark text", icon: Sun },
  { key: "dark", label: "Dark mode", note: "Dark background, light text. Easier on the eyes at night", icon: Moon },
];

export function AppearanceDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme, setTheme } = useTheme();
  return (
    <Modal open={open} title="Appearance" subtitle="Choose how MyPerf looks. Saved on this browser, so it stays after you refresh or log in again." onClose={onClose}
      footer={<Button onClick={onClose}>Done</Button>}>
      <fieldset>
        <legend className="sr-only">Appearance</legend>
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Appearance">
          {options.map((o) => {
            const on = theme === o.key;
            return (
              <button key={o.key} type="button" role="radio" aria-checked={on} onClick={() => setTheme(o.key)}
                className={`relative flex min-h-24 flex-col items-start gap-2 rounded-xl border p-4 text-left outline-none transition
                  focus-visible:ring-2 focus-visible:ring-brand-500 ${on ? "border-brand-600 bg-brand-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${on ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                  <o.icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="text-sm font-semibold text-slate-900">{o.label}</span>
                <span className="text-xs text-slate-500">{o.note}</span>
                {on && <Check className="absolute right-3 top-3 h-5 w-5 text-brand-600" aria-hidden />}
              </button>
            );
          })}
        </div>
      </fieldset>
    </Modal>
  );
}
