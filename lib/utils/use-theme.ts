"use client";

import { useCallback, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/utils/theme-script";

export type ThemePreference = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

function getStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "dark" || stored === "light" || stored === "system" ? stored : "system";
}

function systemPrefersLight(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches;
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === "system" ? (systemPrefersLight() ? "light" : "dark") : preference;
}

function applyResolvedTheme(resolved: ResolvedTheme): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  // Force a synchronous style recalculation. Without this, browsers can leave
  // transitioned properties on descendants (e.g. body's background/color)
  // showing the previous theme's value until an unrelated repaint occurs,
  // since the change originates from an attribute mutation on an ancestor
  // rather than a class/style change on the element itself.
  void root.offsetHeight;
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (getStoredPreference() === "system") {
      applyResolvedTheme(resolveTheme("system"));
      emitChange();
    }
  });
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ThemePreference {
  return getStoredPreference();
}

function getServerSnapshot(): ThemePreference {
  return "system";
}

export function useTheme(): {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemePreference) => void;
} {
  const preference = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const resolvedTheme = resolveTheme(preference);

  const setTheme = useCallback((next: ThemePreference) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    applyResolvedTheme(resolveTheme(next));
    emitChange();
  }, []);

  return { preference, resolvedTheme, setTheme };
}
