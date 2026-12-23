"use client";

import { useCallback, useSyncExternalStore } from "react";

export type ThemeMode = "dark" | "light";
export type ViewMode = "lore" | "recruiter";

export const THEME_STORAGE_KEY = "pf-theme";
export const VIEW_STORAGE_KEY = "pf-view";
const PREFS_EVENT = "pf-preferences-change";

/**
 * Synchronous before-paint initializer injected into <head>.
 * Strictly allow-lists stored values so untrusted strings never reach DOM attributes.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_STORAGE_KEY}");d.dataset.theme=t==="light"?"light":"dark";var v=localStorage.getItem("${VIEW_STORAGE_KEY}");d.dataset.view=v==="recruiter"?"recruiter":"lore";}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.dataset.view="lore";}})();`;

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(PREFS_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(PREFS_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getViewSnapshot(): ViewMode {
  if (typeof document === "undefined") return "lore";
  return document.documentElement.dataset.view === "recruiter"
    ? "recruiter"
    : "lore";
}

export function usePreferences() {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribe,
    getThemeSnapshot,
    () => "dark",
  );
  const view = useSyncExternalStore<ViewMode>(
    subscribe,
    getViewSnapshot,
    () => "lore",
  );

  const setTheme = useCallback((next: ThemeMode) => {
    const safe: ThemeMode = next === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = safe;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, safe);
    } catch {
      // Ignore storage quota / private mode failures
    }
    window.dispatchEvent(new Event(PREFS_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(getThemeSnapshot() === "dark" ? "light" : "dark");
  }, [setTheme]);

  const setView = useCallback((next: ViewMode) => {
    const safe: ViewMode = next === "recruiter" ? "recruiter" : "lore";
    document.documentElement.dataset.view = safe;
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, safe);
    } catch {
      // Ignore storage quota / private mode failures
    }
    window.dispatchEvent(new Event(PREFS_EVENT));
  }, []);

  const toggleView = useCallback(() => {
    setView(getViewSnapshot() === "recruiter" ? "lore" : "recruiter");
  }, [setView]);

  return {
    theme,
    view,
    isRecruiterView: view === "recruiter",
    setTheme,
    toggleTheme,
    setView,
    toggleView,
  };
}
