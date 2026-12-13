// Light / Dark appearance. The choice is saved in this browser (localStorage)
// so it stays after a refresh or a new login. Dark mode works by adding the
// "dark" class to <html>; index.css swaps the colors for that class.
// The login page is ALWAYS light, whatever the user chose.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

export type Theme = "light" | "dark";
const KEY = "myperf_theme";

interface ThemeValue { theme: Theme; setTheme: (t: Theme) => void }

const ThemeContext = createContext<ThemeValue | null>(null);

function readSaved(): Theme {
  try {
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readSaved);
  const { pathname } = useLocation();
  const onLogin = pathname === "/login";

  // Dark only inside the app. The login page stays light.
  useEffect(() => {
    const dark = theme === "dark" && !onLogin;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [theme, onLogin]);

  // Remember the choice.
  useEffect(() => {
    try { localStorage.setItem(KEY, theme); } catch { /* storage blocked: keep it for this visit only */ }
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
