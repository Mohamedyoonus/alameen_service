"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

import { DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/theme";
import type { ThemePreference } from "@/types";

const listeners = new Set<() => void>();

function readTheme(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "system" || value === "light" ? value : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function prefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(theme: ThemePreference): void {
  const dark = theme === "dark" || (theme === "system" && prefersDark());
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      applyTheme(readTheme());
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => DEFAULT_THEME);

  const setTheme = useCallback((next: ThemePreference) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage failures; the theme still applies for this session
    }
    applyTheme(next);
    for (const listener of listeners) listener();
  }, []);

  // Follow OS changes while "system" is selected.
  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const resolvedTheme: "light" | "dark" =
    theme === "system"
      ? typeof window !== "undefined" && prefersDark()
        ? "dark"
        : "light"
      : theme;

  return { theme, resolvedTheme, setTheme };
}
