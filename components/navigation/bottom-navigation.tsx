"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconDumbbell, IconHistory, IconHome, IconSettings } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";
import { isSessionRoute } from "@/lib/utils/route-helpers";

const navItems = [
  { label: "Home", href: "/", icon: IconHome },
  { label: "Workouts", href: "/workouts", icon: IconDumbbell },
  { label: "History", href: "/history", icon: IconHistory },
  { label: "Settings", href: "/settings", icon: IconSettings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNavigation() {
  const pathname = usePathname();

  if (isSessionRoute(pathname)) {
    return null;
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto flex max-w-xl items-stretch justify-between px-2 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+0.375rem)]">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
