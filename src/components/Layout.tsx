// The page frame: left menu (changes by role), profile card, and the page area.
import { useState, type ReactNode } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3, Bell, CalendarClock, ChevronsUpDown, ClipboardCheck, ClipboardList, FileSpreadsheet, FileText, Inbox,
  LayoutDashboard, ListChecks, LogOut, Menu as MenuIcon, Network, RotateCcw, Scale, Send, Star, Users, X, UserPlus, UserCircle } from "lucide-react";
import type { Role } from "../data/types";
import { useMe, useStore } from "../store/Store";
import { unreadCount } from "../store/selectors";
import { Logo } from "./Logo";
import { Avatar, Button, Modal, useOutside } from "./ui";

type Item = { label: string; to: string; icon: typeof Bell };

export const MENUS: Record<Role, Item[]> = {
  ohrm: [
    { label: "Dashboard", to: "/ohrm/dashboard", icon: LayoutDashboard },
    { label: "Templates", to: "/ohrm/templates", icon: FileSpreadsheet },
    { label: "Deadlines", to: "/ohrm/deadlines", icon: CalendarClock },
    { label: "Submissions", to: "/ohrm/submissions", icon: Inbox },
    { label: "Reports", to: "/ohrm/reports", icon: BarChart3 },
    { label: "Appeals", to: "/ohrm/appeals", icon: Scale },
    { label: "Add account", to: "/ohrm/accounts", icon: UserPlus },
  ],
  ome: [
    { label: "Create APCR", to: "/ome/apcr", icon: FileText },
    { label: "Assign APCR", to: "/ome/assign", icon: Network },
    { label: "Review OPCR / IPCR", to: "/ome/review", icon: ClipboardCheck },
  ],
  dean: [
    { label: "Office OPCR", to: "/dean/office-opcr", icon: FileText },
    { label: "Monitoring", to: "/dean/monitoring", icon: Users },
    { label: "Grade IPCRs", to: "/dean/grade", icon: Star },
    { label: "Submit office OPCR", to: "/dean/submit-opcr", icon: Send },
    { label: "Appeals", to: "/dean/appeals", icon: Scale },
  ],
  head: [
    { label: "Office OPCR", to: "/head/office-opcr", icon: FileText },
    { label: "Monitoring", to: "/head/monitoring", icon: Users },
    { label: "Grade IPCRs", to: "/head/grade", icon: Star },
    { label: "Submit office OPCR", to: "/head/submit-opcr", icon: Send },
    { label: "Appeals", to: "/head/appeals", icon: Scale },
  ],
  chair: [
    { label: "Department tasks", to: "/chair/tasks", icon: ListChecks },
    { label: "Monitoring", to: "/chair/monitoring", icon: Users },
    { label: "My IPCR", to: "/chair/my-ipcr", icon: ClipboardList },
  ],
  employee: [
    { label: "My IPCR", to: "/employee/my-ipcr", icon: ClipboardList },
    { label: "Graded IPCR", to: "/employee/graded", icon: Star },
  ],
  ovcaa: [
    { label: "Grade OPCRs", to: "/ovcaa/grade", icon: Star },
    { label: "Appeals", to: "/ovcaa/appeals", icon: Scale },
  ],
};

export const homeOf = (role: Role) => MENUS[role][0].to;

function NavItem({ item, badge, onClick }: { item: Item; badge?: number; onClick?: () => void }) {
  const Icon = item.icon;
  return (
    <NavLink to={item.to} onClick={onClick}
      className={({ isActive }) => `relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition
      ${isActive ? "bg-brand-50 font-semibold text-brand-700 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-brand-600" : "text-slate-600 hover:bg-slate-100"}`}>
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
      {!!badge && <span className="ml-auto rounded-full bg-red-600 px-1.5 text-xs font-bold leading-5 text-white">{badge}</span>}
    </NavLink>
  );
}

function ProfileCard() {
  const me = useMe();
  const { logout } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const ref = useOutside<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div className="relative" ref={ref}>
      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl" role="menu">
          <button type="button" onClick={() => { setOpen(false); nav(`/${me.role}/profile`); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50">
            <UserCircle className="h-4 w-4" /> My profile
          </button>
          <button type="button" onClick={() => { setOpen(false); setConfirm(true); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-700 hover:bg-red-50">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left hover:bg-slate-50">
        <Avatar initials={me.initials} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{me.last}</span>
          <span className="block truncate text-xs text-slate-500">{me.position}{me.office ? ` · ${me.dept ?? me.office}` : ""}</span>
        </span>
        <ChevronsUpDown className="h-4 w-4 text-slate-400" />
      </button>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Log out?" width={420} center tone="danger"
        footer={<><Button onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={() => { logout(); nav("/login"); }}>Log out</Button></>}>
        <p>You will need your employee ID and password to log in again.</p>
      </Modal>
    </div>
  );
}

export function Layout() {
  const me = useMe();
  const { state, toasts } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = MENUS[me.role];
  const unread = unreadCount(state, me.id);

  const sidebar: ReactNode = (
    <div className="flex h-full flex-col gap-1 px-3.5 py-5">
      <div className="mb-5 flex items-center justify-between px-2">
        <Logo />
        <button type="button" className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
      </div>
      <nav aria-label="Main menu" className="flex flex-col gap-1">
        {items.map((it) => <NavItem key={it.to} item={it} onClick={() => setMobileOpen(false)} />)}
        <NavItem item={{ label: "Notifications", to: `/${me.role}/notifications`, icon: Bell }} badge={unread} onClick={() => setMobileOpen(false)} />
      </nav>
      <div className="mt-auto pt-4"><ProfileCard /></div>
    </div>
  );

  return (
    <div className="flex h-full">
      <aside className="no-print hidden w-[256px] shrink-0 border-r border-slate-200 bg-white lg:block">{sidebar}</aside>
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="h-full w-[272px] bg-white" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-top no-print flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button type="button" aria-label="Open menu" className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setMobileOpen(true)}><MenuIcon className="h-5 w-5" /></button>
          <Logo size={30} />
        </header>
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-[1180px]"><Outlet /></div>
        </main>
      </div>
      <div className="no-print fixed bottom-5 right-5 z-[60] flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="rounded-xl bg-brand-700 px-4 py-3 text-sm font-medium text-white shadow-lg">{t.text}</div>)}
      </div>
    </div>
  );
}
