import { createContext, useContext } from "react";

export type Theme = "dark" | "light";
export type Accent = "blue" | "purple" | "seagreen";

export interface ThemeContextValue {
  theme: Theme;
  accent: Accent;
  setTheme: (t: Theme) => void;
  setAccent: (a: Accent) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  accent: "blue",
  setTheme: () => {},
  setAccent: () => {},
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}
