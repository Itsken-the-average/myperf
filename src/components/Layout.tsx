// Page frame: sidebar (logo, quick search, menu, user card) + main area.
// On phones and tablets the sidebar becomes a slide-in menu.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronsUpDown, KeyRound, LogOut, Menu, RotateCcw, Search, UserRound, X } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import { useStore } from "../store/AppStore";
import { navByRole } from "../nav";
import { ConfirmDialog, Toast } from "./ui";
import { ChangePasswordDialog } from "./ChangePasswordDialog";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { state, reset } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  // Close the phone menu and user menu after moving to another page.
  useEffect(() => { setDrawer(false); setMenu(false); }, [location.pathname]);

  // Ctrl + K focuses the quick search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("nav-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const groups = useMemo(() => {
    if (!user) return [];
    const q = query.trim().toLowerCase();
    return navByRole[user.role]
      .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length);
  }, [user, query]);

  if (!user) return null;

  const badgeCount = (b?: string) => {
    if (b === "notices") return state.notices[user.role].filter((n) => !n.read).length;
    if (b === "requests") return state.requests.filter((r) => r.status === "pending").length;
    return 0;
  };

  const sidebar = (mobile: boolean) => {
    const mini = collapsed && !mobile;
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2 px-4 pt-5">
          <div className="flex items-center gap-2">
            <img src="/msun-logo.png" alt="MSU at Naawan logo" className="h-9 w-9 rounded-full" />
            {!mini && <span className="text-lg font-bold text-brand-600">MyPerf</span>}
          </div>
          {mobile ? (
            <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
          ) : (
            <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label={mini ? "Expand sidebar" : "Collapse sidebar"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50">
              <ChevronLeft className={`h-4 w-4 transition ${mini ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>

        {!mini && (
          <label className="relative mx-4 mt-5 block">
            <span className="sr-only">Search the menu</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input id="nav-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search"
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-14 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
            <kbd className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:block">Ctrl K</kbd>
          </label>
        )}

        <nav className="mt-4 flex-1 overflow-y-auto px-3" aria-label="Main menu">
          {groups.map((g) => (
            <div key={g.title} className="mb-4">
              {!mini && <p className="px-3 pb-1.5 text-xs font-semibold text-slate-500">{g.title}</p>}
              <ul className="space-y-1">
                {g.items.map((item) => {
                  const count = badgeCount(item.badge);
                  return (
                    <li key={item.to}>
                      <NavLink to={item.to} title={item.label}
                        className={({ isActive }) => `relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition
                          focus-visible:ring-2 focus-visible:ring-brand-500 ${isActive ? "bg-brand-50 text-brand-600 before:absolute before:-left-3 before:h-6 before:w-1 before:rounded-r before:bg-brand-600" : "text-slate-700 hover:bg-slate-100"}`}>
                        <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
                        {!mini && <span className="flex-1">{item.label}</span>}
                        {!mini && count > 0 && <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">{count}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {groups.length === 0 && <p className="px-3 text-sm text-slate-500">No menu item matches "{query}".</p>}
        </nav>

        {/* User card. Log out is inside this menu, with a Yes / No warning. */}
        <div className="relative p-3">
          {menu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 rounded-xl border border-slate-200 bg-white p-2 shadow-lg" role="menu">
              <button role="menuitem" type="button" onClick={() => navigate("/profile")} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><UserRound className="h-4 w-4" /> My profile</button>
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setPwOpen(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><KeyRound className="h-4 w-4" /> Change password</button>
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setConfirmReset(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><RotateCcw className="h-4 w-4" /> Reset demo data</button>
              <hr className="my-1 border-slate-100" />
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setConfirmLogout(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Log out</button>
            </div>
          )}
          <button type="button" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu}
            className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 text-left outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-500">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{user.initials}</span>
            {!mini && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">{user.short}</span>
                  <span className="block truncate text-xs text-slate-500">{user.subtitle}</span>
                </span>
                <ChevronsUpDown className="h-4 w-4 text-slate-400" aria-hidden />
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className={`no-print sticky top-0 hidden h-screen shrink-0 border-r border-slate-200 bg-white lg:block ${collapsed ? "w-20" : "w-64"}`}>
        {sidebar(false)}
      </aside>

      {/* Phone / tablet top bar */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
        <div className="flex items-center gap-2">
          <img src="/msun-logo.png" alt="" className="h-8 w-8 rounded-full" />
          <span className="font-bold text-brand-600">MyPerf</span>
        </div>
        <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="inline-flex h-12 w-12 items-center justify-center rounded-lg hover:bg-slate-100"><Menu className="h-6 w-6" /></button>
      </header>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/40" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-white shadow-xl">{sidebar(true)}</aside>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>

      <ConfirmDialog open={confirmLogout} title="Log out" message="Are you sure you want to log out?"
        onCancel={() => setConfirmLogout(false)} onConfirm={() => { setConfirmLogout(false); logout(); navigate("/login"); }} danger />
      <ConfirmDialog open={confirmReset} title="Reset demo data" message="This puts all sample data back to the start. Continue?" confirmLabel="Reset"
        onCancel={() => setConfirmReset(false)} onConfirm={() => { setConfirmReset(false); reset(); setToast("Demo data reset"); }} />
      <ChangePasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} onSaved={() => setToast("Password changed (demo only)")} />
      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
