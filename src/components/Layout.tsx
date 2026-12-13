// Page frame: sidebar (logo, quick search, menu, user card) + main area.
// Desktop: the sidebar collapses to icons with a slow, smooth animation.
// Phones and tablets: the sidebar slides in and out from the left.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronsUpDown, KeyRound, LogOut, Menu, RotateCcw, Search, SunMoon, UserRound, X } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import { useStore } from "../store/AppStore";
import { navByRole } from "../nav";
import { ConfirmDialog, Toast } from "./ui";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { AppearanceDialog } from "./AppearanceDialog";

/** How long the sidebar takes to open or close (milliseconds). Matches duration-500 below. */
const SIDEBAR_MS = 500;

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { state, reset } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false); // what the user asked for (narrow or wide)
  const [compact, setCompact] = useState(false);     // icon-only layout, switched on after the closing animation
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  // Closing: the labels fade first, the width shrinks slowly, THEN the icons center.
  // Opening: the layout returns right away, the width grows slowly, then the labels fade in.
  useEffect(() => {
    if (!collapsed) { setCompact(false); return; }
    const t = setTimeout(() => setCompact(true), SIDEBAR_MS);
    return () => clearTimeout(t);
  }, [collapsed]);

  // Close the phone menu and user menu after moving to another page.
  useEffect(() => { setDrawer(false); setMenu(false); }, [location.pathname]);

  // Open the sidebar (if it is collapsed) and put the cursor in the search box.
  const openSearch = () => {
    setCollapsed(false);
    setTimeout(() => document.getElementById("nav-search")?.focus(), 80);
  };

  // Ctrl + K focuses the quick search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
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
    const mini = compact && !mobile;     // icon-only layout
    const hide = collapsed && !mobile;   // labels fading out while closing
    // Labels fade out quickly when closing, and fade in a little late when opening.
    const fade = `transition-opacity duration-300 motion-reduce:transition-none ${hide ? "opacity-0" : "opacity-100 delay-200"}`;

    return (
      <div className="flex h-full flex-col">
        {/* Header. When collapsed, the logo is hidden and only the open button shows. */}
        <div className={`flex items-center gap-2 pt-5 ${mini ? "justify-center px-2" : "justify-between px-4"}`}>
          {!mini && (
            <div className={`flex min-w-0 items-center gap-2 overflow-hidden ${fade}`}>
              <img src="/msun-logo.png" alt="MSU at Naawan logo" className="h-9 w-9 shrink-0 rounded-full" />
              <span className="whitespace-nowrap text-lg font-bold text-brand-600">MyPerf</span>
            </div>
          )}
          {mobile ? (
            <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
          ) : (
            <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50">
              <ChevronLeft className={`h-4 w-4 transition-transform duration-500 motion-reduce:transition-none ${collapsed ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>

        {/* Collapsed: the search box becomes a search icon. Clicking it opens the sidebar and the search. */}
        {mini && (
          <div className="mt-5 px-2">
            <button type="button" onClick={openSearch} aria-label="Search the menu (Ctrl K)" title="Search (Ctrl K)"
              className="flex min-h-11 w-full items-center justify-center rounded-lg border border-slate-200 text-slate-500 outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-brand-500">
              <Search className="h-[18px] w-[18px]" aria-hidden />
            </button>
          </div>
        )}

        {!mini && (
          <label className={`relative mx-4 mt-5 block ${fade}`}>
            <span className="sr-only">Search the menu</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input id="nav-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" tabIndex={hide ? -1 : 0}
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-14 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
            <kbd className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:block">Ctrl K</kbd>
          </label>
        )}

        <nav className={`mt-4 flex-1 overflow-y-auto overflow-x-hidden ${mini ? "px-2" : "px-3"}`} aria-label="Main menu">
          {groups.map((g, gi) => (
            <div key={g.title} className="mb-4">
              {mini
                ? gi > 0 && <hr className="mx-3 mb-4 border-slate-200" aria-hidden />
                : <p className={`whitespace-nowrap px-3 pb-1.5 text-xs font-semibold text-slate-500 ${fade}`}>{g.title}</p>}
              <ul className="space-y-1">
                {g.items.map((item) => {
                  const count = badgeCount(item.badge);
                  return (
                    <li key={item.to}>
                      <NavLink to={item.to} title={item.label}
                        className={({ isActive }) => `relative flex min-h-11 items-center gap-3 rounded-lg text-sm font-medium outline-none transition-colors
                          focus-visible:ring-2 focus-visible:ring-brand-500 ${mini ? "justify-center px-0" : "px-3"}
                          ${isActive ? "bg-brand-50 text-brand-600 before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-lg before:bg-brand-600" : "text-slate-700 hover:bg-slate-100"}`}>
                        <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
                        {!mini && <span className={`flex-1 whitespace-nowrap ${fade}`}>{item.label}</span>}
                        {!mini && count > 0 && <span className={`rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white ${fade}`}>{count}</span>}
                        {mini && count > 0 && <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-brand-600" aria-label={`${count} new`} />}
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
        <div className={`relative ${mini ? "p-2" : "p-3"}`}>
          {menu && (
            <div className={`absolute bottom-full mb-2 rounded-xl border border-slate-200 bg-white p-2 shadow-lg ${mini ? "left-2 z-50 w-56" : "left-3 right-3"}`} role="menu">
              <button role="menuitem" type="button" onClick={() => navigate("/profile")} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><UserRound className="h-4 w-4" /> My profile</button>
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setPwOpen(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><KeyRound className="h-4 w-4" /> Change password</button>
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setAppearanceOpen(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><SunMoon className="h-4 w-4" /> Appearance</button>
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setConfirmReset(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-slate-100"><RotateCcw className="h-4 w-4" /> Reset demo data</button>
              <hr className="my-1 border-slate-100" />
              <button role="menuitem" type="button" onClick={() => { setMenu(false); setConfirmLogout(true); }} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Log out</button>
            </div>
          )}
          <button type="button" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu}
            className={`flex min-h-14 w-full items-center gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white text-left outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-500 ${mini ? "justify-center px-0" : "px-3"}`}>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{user.initials}</span>
            {!mini && (
              <>
                <span className={`min-w-0 flex-1 ${fade}`}>
                  <span className="block truncate text-sm font-semibold text-slate-900">{user.short}</span>
                  <span className="block truncate text-xs text-slate-500">{user.subtitle}</span>
                </span>
                <ChevronsUpDown className={`h-4 w-4 shrink-0 text-slate-400 ${fade}`} aria-hidden />
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar: the width changes slowly (500 ms) when it opens or closes. */}
      <aside
        className={`no-print sticky top-0 hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-[width] duration-500 ease-in-out motion-reduce:transition-none lg:block
          ${collapsed ? "w-20" : "w-64"} ${compact ? "overflow-visible" : "overflow-hidden"}`}>
        {sidebar(false)}
      </aside>

      {/* Phone / tablet top bar */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
        <div className="flex items-center gap-2">
          <img src="/msun-logo.png" alt="" className="h-8 w-8 rounded-full" />
          <span className="font-bold text-brand-600">MyPerf</span>
        </div>
        <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer} className="inline-flex h-12 w-12 items-center justify-center rounded-lg hover:bg-slate-100"><Menu className="h-6 w-6" /></button>
      </header>

      {/* Phone / tablet menu: slides in and out slowly instead of popping. */}
      <div className={`fixed inset-0 z-40 lg:hidden ${drawer ? "" : "pointer-events-none"}`} aria-hidden={!drawer} inert={!drawer}>
        <button type="button" aria-label="Close menu" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)}
          className={`absolute inset-0 bg-black/50 transition-opacity duration-500 motion-reduce:transition-none ${drawer ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-white shadow-xl transition-transform duration-500 ease-in-out motion-reduce:transition-none ${drawer ? "translate-x-0" : "-translate-x-full"}`}>
          {sidebar(true)}
        </aside>
      </div>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>

      <ConfirmDialog open={confirmLogout} title="Log out" message="Are you sure you want to log out?"
        onCancel={() => setConfirmLogout(false)} onConfirm={() => { setConfirmLogout(false); logout(); navigate("/login"); }} danger />
      <ConfirmDialog open={confirmReset} title="Reset demo data" message="This puts all sample data back to the start. Continue?" confirmLabel="Reset"
        onCancel={() => setConfirmReset(false)} onConfirm={() => { setConfirmReset(false); reset(); setToast("Demo data reset"); }} />
      <AppearanceDialog open={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
      <ChangePasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} onSaved={() => setToast("Password changed (demo only)")} />
      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
