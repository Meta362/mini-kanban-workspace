"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { MESSAGES, type Messages } from "@/lib/i18n/messages";
import {
  getLocaleClientSnapshot,
  getLocaleServerSnapshot,
  setLocale,
  subscribeLocale,
} from "@/lib/i18n/store";
import type { Locale } from "@/lib/i18n/types";
import {
  getThemeClientSnapshot,
  getThemeServerSnapshot,
  setTheme,
  subscribeTheme,
  toggleTheme,
  type ThemeMode,
} from "@/lib/theme/store";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Messages;
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => ThemeMode;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocaleClientSnapshot,
    getLocaleServerSnapshot
  );

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeClientSnapshot,
    getThemeServerSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: MESSAGES[locale],
      theme,
      setTheme,
      toggleTheme,
    }),
    [locale, theme]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}
