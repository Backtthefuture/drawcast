"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import en from "./en";
import zhCN from "./zh-CN";
import type { Locale } from "./en";

export type LocaleCode = "en" | "zh-CN";

const LOCALES: Record<LocaleCode, Locale> = {
  en,
  "zh-CN": zhCN,
};

export const LOCALE_LABELS: Record<LocaleCode, string> = {
  en: "English",
  "zh-CN": "中文",
};

const STORAGE_KEY = "drawcast-locale";

function getInitialLocale(): LocaleCode {
  if (typeof window === "undefined") return "en";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in LOCALES) return stored as LocaleCode;
  } catch {}
  // Detect from browser language
  const lang = navigator.language;
  if (lang.startsWith("zh")) return "zh-CN";
  return "en";
}

interface LocaleContextValue {
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
  t: Locale;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  t: en,
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");
  const [mounted, setMounted] = useState(false);

  // Initialize locale on mount (client-side only)
  useEffect(() => {
    setLocaleState(getInitialLocale());
    setMounted(true);
  }, []);

  const setLocale = useCallback((code: LocaleCode) => {
    setLocaleState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {}
  }, []);

  const t = LOCALES[locale] || en;

  // Avoid hydration mismatch: render with default locale until mounted
  const value: LocaleContextValue = {
    locale: mounted ? locale : "en",
    setLocale,
    t: mounted ? t : en,
  };

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

/** Get the full locale context (locale code, setter, and translations). */
export function useLocale() {
  return useContext(LocaleContext);
}

/** Shorthand: get just the translation object. */
export function useT(): Locale {
  return useContext(LocaleContext).t;
}
