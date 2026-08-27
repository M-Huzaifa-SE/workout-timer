"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Chromium-only event; not yet in TS's lib.dom.d.ts.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// True when already running as an installed app: a PWA launched from the
// home screen (Android/desktop), an Android TWA/Play Store wrapper (which
// browsers also report as display-mode: standalone), or iOS's older
// non-standard `navigator.standalone` flag.
function getIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const displayModeStandalone = window.matchMedia?.("(display-mode: standalone)").matches ?? false;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return displayModeStandalone || iosStandalone;
}

function subscribeToStandalone(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia("(display-mode: standalone)");
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

// Server and the pre-hydration client render both assume "not standalone" —
// display-mode can only be known once we're in the browser, and using the
// same value for both avoids a hydration mismatch.
function getStandaloneServerSnapshot(): boolean {
  return false;
}

export function useInstallPrompt() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const isStandalone = useSyncExternalStore(subscribeToStandalone, getIsStandalone, getStandaloneServerSnapshot);

  useEffect(() => {
    function handleBeforeInstallPrompt(event: Event) {
      // Prevent the browser's own default mini-infobar; we surface our own
      // affordance instead, in Settings, on the user's own terms.
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    }
    function handleAppInstalled() {
      setInstallEvent(null);
      setInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  async function promptInstall(): Promise<void> {
    if (!installEvent) return;
    try {
      await installEvent.prompt();
      await installEvent.userChoice;
    } catch {
      // The prompt can only be used once; a stale/duplicate call is safe to ignore.
    } finally {
      setInstallEvent(null);
    }
  }

  return {
    // Only true when the browser has actually offered an installable prompt,
    // the app isn't already installed this session, and we're not already
    // running standalone (home-screen PWA, Android TWA, or iOS standalone) —
    // never a guess.
    isInstallable: installEvent !== null && !installed && !isStandalone,
    installed,
    isStandalone,
    promptInstall,
  };
}
