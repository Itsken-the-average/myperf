// Sidebar menu for each role, grouped like the Figma screens.
import type { LucideIcon } from "lucide-react";
import { Bell, CalendarDays, ClipboardCheck, FileCheck2, FilePen, FileText, Flag, Gauge, Gavel, Inbox, LayoutGrid, MessageSquare, BarChart3, Award, Star, Trophy, Workflow, CircleCheck, ClipboardList, FileStack } from "lucide-react";
import type { Role } from "./types";

export interface NavItem { to: string; label: string; icon: LucideIcon; badge?: "notices" | "requests" | "rate" }
export interface NavGroup { title: string; items: NavItem[] }

const dash: NavItem = { to: "/dashboard", label: "Dashboard", icon: LayoutGrid };
const notif: NavItem = { to: "/notifications", label: "Notifications", icon: Bell, badge: "notices" };

export const navByRole: Record<Role, NavGroup[]> = {
  Faculty: [
    { title: "Overview", items: [dash, notif] },
    { title: "My work", items: [
      { to: "/office-opcr", label: "Office OPCR", icon: FileText },
      { to: "/my-ipcr", label: "My IPCR", icon: ClipboardList },
      { to: "/accomplishments", label: "Accomplishments", icon: Award },
      { to: "/my-rating", label: "My Rating", icon: Star },
    ] },
  ],
  Dean: [
    { title: "Overview", items: [dash, notif] },
    { title: "Office A", items: [
      { to: "/office-opcr", label: "Office OPCR", icon: FileText },
      { to: "/cascade", label: "Cascade IPCRs", icon: Workflow },
      { to: "/requests", label: "Requests", icon: Inbox, badge: "requests" },
      { to: "/rate", label: "Rate IPCRs", icon: Star },
    ] },
  ],
  OHRM: [
    { title: "Review cycle", items: [dash,
      { to: "/templates", label: "Templates", icon: FileStack },
      { to: "/deadlines", label: "Deadlines", icon: CalendarDays },
    ] },
    { title: "Monitoring", items: [
      { to: "/submissions", label: "Submissions", icon: Inbox },
      { to: "/flagged", label: "Flagged Items", icon: Flag },
      { to: "/appeals", label: "Appeals", icon: MessageSquare },
    ] },
    { title: "Reporting", items: [{ to: "/reports", label: "Reports", icon: BarChart3 }] },
  ],
  OME: [
    { title: "Overview", items: [dash, notif] },
    { title: "OPCRs", items: [
      { to: "/opcr-entry", label: "OPCR Entry", icon: FilePen },
      { to: "/check-opcrs", label: "Check OPCRs", icon: FileCheck2 },
    ] },
    { title: "Assessment", items: [{ to: "/office-assessment", label: "Office Assessment", icon: Gauge }] },
  ],
  PMT: [
    { title: "Overview", items: [dash, notif] },
    { title: "PMT work", items: [
      { to: "/opcr-review", label: "OPCR Review", icon: ClipboardCheck },
      { to: "/appeals", label: "Appeals", icon: Gavel },
      { to: "/top-performers", label: "Top Performers", icon: Trophy },
    ] },
  ],
  Chancellor: [
    { title: "Overview", items: [dash, notif] },
    { title: "Approvals", items: [
      { to: "/opcr-approval", label: "OPCR Approval", icon: CircleCheck },
      { to: "/office-ratings", label: "Office Ratings", icon: Gauge },
      { to: "/top-performers", label: "Top Performers", icon: Trophy },
    ] },
  ],
};
