// One place that keeps all MyPerf data (mock data saved in the browser).
// Pages read `state` and change it with `update(d => { ...change d... })`.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { State, User } from "../data/types";
import { seedState } from "../data/seed";

const KEY = "myperf-state-v4"; // bump when the sample data changes
const USER_KEY = "myperf-user";

type Toast = { id: number; text: string };

interface Ctx {
  state: State;
  user: User | null;
  update: (fn: (d: State) => void) => void;
  login: (empId: string, password: string, remember?: boolean) => User | null;
  logout: () => void;
  resetDemo: () => void;
  toast: (text: string) => void;
  toasts: Toast[];
}

const StoreCtx = createContext<Ctx | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as State;
  } catch { /* ignore */ }
  return seedState();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [userId, setUserId] = useState<string | null>(() => {
    try { return localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY); } catch { return null; }
  });
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const update = useCallback((fn: (d: State) => void) => {
    setState((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });
  }, []);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const login = useCallback((empId: string, password: string, remember = false) => {
    const u = state.users.find((x) => x.empId === empId.trim() && x.password === password);
    if (u) {
      setUserId(u.id);
      // "Remember me" keeps you logged in after closing the browser
      try { (remember ? localStorage : sessionStorage).setItem(USER_KEY, u.id); } catch { /* ignore */ }
    }
    return u ?? null;
  }, [state.users]);

  const logout = useCallback(() => {
    setUserId(null);
    try { localStorage.removeItem(USER_KEY); sessionStorage.removeItem(USER_KEY); } catch { /* ignore */ }
  }, []);

  const resetDemo = useCallback(() => {
    setState(seedState());
    toast("Sample data was reset.");
  }, [toast]);

  const user = useMemo(() => state.users.find((u) => u.id === userId) ?? null, [state.users, userId]);

  const value = useMemo(() => ({ state, user, update, login, logout, resetDemo, toast, toasts }),
    [state, user, update, login, logout, resetDemo, toast, toasts]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}

/** The signed-in user (pages are only shown after login). */
export function useMe(): User {
  const { user } = useStore();
  if (!user) throw new Error("Not logged in");
  return user;
}
