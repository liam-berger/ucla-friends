import React, { createContext, useContext, useMemo } from "react";
import { darkPalette, palette, type AppPalette } from "./palette";

export type ThemeMode = "light" | "dark";

type ThemeContextValue = {
  colors: AppPalette;
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  colors: palette,
  mode: "light",
  isDark: false,
  toggleTheme: () => {}
});

type Props = {
  children: React.ReactNode;
  mode: ThemeMode;
  onToggleTheme: () => void;
};

export function ThemeProvider({ children, mode, onToggleTheme }: Props) {
  const value = useMemo<ThemeContextValue>(() => {
    return {
      colors: mode === "dark" ? darkPalette : palette,
      mode,
      isDark: mode === "dark",
      toggleTheme: onToggleTheme
    };
  }, [mode, onToggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
