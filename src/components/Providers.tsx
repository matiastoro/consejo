"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider, useColorScheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "@/lib/theme";
import { I18nProvider } from "@/lib/i18n/I18nProvider";

export type ThemeMode = "light" | "dark";

// Modo resuelto (si la persona no eligió, el del sistema) y un cambio manual
// que MUI recuerda en localStorage.
export function useColorMode() {
  const { mode, systemMode, setMode } = useColorScheme();
  const resolved: ThemeMode = (mode === "system" ? systemMode : mode) ?? "light";
  return { mode: resolved, setMode: (m: ThemeMode) => setMode(m) };
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <I18nProvider>
        <ThemeProvider theme={theme} defaultMode="system" disableTransitionOnChange>
          <CssBaseline enableColorScheme />
          {children}
        </ThemeProvider>
      </I18nProvider>
    </SessionProvider>
  );
}
