"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type Theme = "light" | "dark";

type AdminThemeContextValue = {
  theme: Theme;
  ready: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
};

const STORAGE_KEY = "penielque-admin-theme";

const AdminThemeContext = createContext<AdminThemeContextValue | null>(null);

function applyTheme(theme: Theme) {
  const root = document.querySelector(".admin-root");
  if (root instanceof HTMLElement) {
    root.dataset.theme = theme;
  }
  document.documentElement.dataset.adminTheme = theme;
}

export function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const preferred =
      stored === "dark" || stored === "light"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    setThemeState(preferred);
    applyTheme(preferred);
    setReady(true);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    applyTheme(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo(
    () => ({ theme, ready, toggleTheme, setTheme }),
    [theme, ready, toggleTheme, setTheme],
  );

  return (
    <AdminThemeContext.Provider value={value}>{children}</AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    return {
      theme: "light" as Theme,
      ready: false,
      toggleTheme: () => undefined,
      setTheme: () => undefined,
    };
  }
  return ctx;
}
