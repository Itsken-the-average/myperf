// After login, shows the prototype that belongs to the user's role (its own UI and flow).
import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import type { Role } from "../types";

const FILE: Record<Role, string> = { OHRM: "ohrm", OME: "ome", Dean: "head", Faculty: "employee" };

export default function PrototypeFrame() {
  const { user, logout } = useAuth();
  // The prototype's "Log out" button tells this page to sign out.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => { if (e.data === "myperf-logout") logout(); };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [logout]);
  if (!user) return <Navigate to="/login" replace />;
  return <iframe key={user.employeeId} title={`MyPerf ${user.role}`} src={`${import.meta.env.BASE_URL}prototypes/${FILE[user.role]}.html`} className="fixed inset-0 h-full w-full border-0 bg-white" />;
}
