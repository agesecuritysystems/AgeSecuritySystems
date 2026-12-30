import { useEffect, useState, type ReactNode } from "react";
import { ThemeContext, type Accent, type Theme } from "./theme-context";

export type { Accent, Theme } from "./theme-context";

function readStoredTheme(): Theme {
  const stored = localStorage.getItem("theme");
  return stored === "dark" || stored === "light" ? stored : "light";
}

function readStoredAccent(): Accent {
  const stored = localStorage.getItem("accent");
  return stored === "blue" || stored === "purple" || stored === "seagreen"
    ? stored
    : "blue";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme);
  const [accent, setAccentState] = useState<Accent>(readStoredAccent);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("theme", t);
  };

  const setAccent = (a: Accent) => {
    setAccentState(a);
    localStorage.setItem("accent", a);
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-accent", accent);
  }, [theme, accent]);

  return (
    <ThemeContext.Provider value={{ theme, accent, setTheme, setAccent, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
