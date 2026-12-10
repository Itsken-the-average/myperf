// Who is logged in. Mock login: checks the sample accounts in data.ts.
// Only the employee ID is saved in the browser, never the password.
import { createContext, useContext, useState, type ReactNode } from "react";
import type { User } from "../types";
import { findUser } from "../data";

const KEY = "myperf_user";

interface AuthValue {
  user: User | null;
  login: (employeeId: string, password: string, remember: boolean) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

function readSaved(): User | null {
  try {
    const id = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
    return id ? findUser(id) ?? null : null;
  } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSaved);

  async function login(employeeId: string, password: string, remember: boolean) {
    await new Promise((r) => setTimeout(r, 700)); // pretend to contact the server
    const found = findUser(employeeId);
    if (!found || found.password !== password) return false;
    try { (remember ? localStorage : sessionStorage).setItem(KEY, found.employeeId); } catch { /* ignore */ }
    setUser(found);
    return true;
  }

  function logout() {
    try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* ignore */ }
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
