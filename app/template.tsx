"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { isSessionRoute } from "@/lib/utils/route-helpers";

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Session screens hide the bottom nav (see BottomNavigation), so they don't
  // need the padding reserved to clear it — just the device's own safe area.
  const onSessionRoute = isSessionRoute(pathname);

  return (
    <div
      className={cn(
        // Reserves the device's actual status-bar/notch height (0 on
        // browsers/devices that don't report one, so this never adds
        // visible space where it isn't needed) — stacks on top of each
        // page's own existing header padding rather than replacing it.
        // --safe-area-top/--safe-area-bottom (app/globals.css) resolve to
        // the value MainActivity.java bridges in natively on Android, or
        // the standard env() everywhere else — see globals.css for why.
        "animate-fade-in-up mx-auto flex w-full max-w-xl flex-1 flex-col pt-[var(--safe-area-top)]",
        onSessionRoute
          ? "pb-[var(--safe-area-bottom)]"
          : // Same 7rem clearance as before (pb-28) on devices with no bottom
            // inset, plus the device's actual gesture-bar/home-indicator
            // height on top of that where one exists.
            "pb-[calc(7rem+var(--safe-area-bottom))]"
      )}
    >
      {children}
    </div>
  );
}
