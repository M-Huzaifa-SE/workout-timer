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
        "animate-fade-in-up mx-auto flex w-full max-w-xl flex-1 flex-col",
        onSessionRoute ? "pb-[env(safe-area-inset-bottom)]" : "pb-28"
      )}
    >
      {children}
    </div>
  );
}
