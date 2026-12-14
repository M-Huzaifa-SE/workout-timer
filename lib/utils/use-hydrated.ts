"use client";

import { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => {};
}

// False during server render and the client's hydration pass, true afterwards.
// Screens that seed state from localStorage (session timers, the edit form)
// wait for this, because during hydration localStorage-backed hooks still
// return their server defaults (sample workouts, default settings).
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
