"use client";

import { useEffect, useRef } from "react";
import { isWakeLockSupported, releaseWakeLock, requestWakeLock } from "@/lib/timer/timer-wake-lock";

// Keeps the screen awake while `active` is true (an actively-running workout
// phase), and releases it as soon as it isn't — paused, completed, ended, or
// unmounted. No-ops entirely, silently, on browsers without the API.
export function useWakeLock(active: boolean): void {
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (!isWakeLockSupported()) return;
    let cancelled = false;

    async function acquire() {
      const sentinel = await requestWakeLock();
      if (cancelled) {
        // `active` already flipped back off (or we unmounted) while the
        // request was in flight — release it instead of holding a lock
        // nothing wants anymore.
        void releaseWakeLock(sentinel);
        return;
      }
      sentinelRef.current = sentinel;
      sentinel?.addEventListener("release", () => {
        // The browser can release the lock on its own (tab hidden, low
        // battery, etc.) — clear our reference so state stays accurate and
        // the visibility handler below knows it's free to reacquire.
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
        }
      });
    }

    if (active) {
      void acquire();
    } else {
      const sentinel = sentinelRef.current;
      sentinelRef.current = null;
      void releaseWakeLock(sentinel);
    }

    return () => {
      cancelled = true;
    };
  }, [active]);

  useEffect(() => {
    if (!isWakeLockSupported()) return;

    function handleVisibilityChange() {
      if (document.visibilityState === "visible" && active && !sentinelRef.current) {
        void requestWakeLock().then((sentinel) => {
          sentinelRef.current = sentinel;
        });
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [active]);

  useEffect(() => {
    return () => {
      void releaseWakeLock(sentinelRef.current);
      sentinelRef.current = null;
    };
  }, []);
}
