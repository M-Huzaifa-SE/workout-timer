"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Registration is best-effort — the app must work identically without
      // it, so a failure here (unsupported context, blocked, etc.) is silent.
    });
  }, []);

  return null;
}
