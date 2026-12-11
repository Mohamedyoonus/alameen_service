import type { ThemePreference } from "@/types";

export const THEME_STORAGE_KEY = "scm:theme";
export const DEFAULT_THEME: ThemePreference = "light";

/**
 * Inlined in the root layout's <head> so the saved theme is applied before
 * the first paint (no light/dark flash). Keep in sync with `applyTheme` in
 * `src/hooks/use-theme.ts`.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}")||"${DEFAULT_THEME}";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
