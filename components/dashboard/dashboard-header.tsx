import Link from "next/link";
import { IconSettings } from "@/components/ui/icons";

function getGreeting(hour: number): string {
  if (hour < 5) return "Still up?";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardHeader() {
  const greeting = getGreeting(new Date().getHours());

  return (
    <header className="flex items-start justify-between px-5 pt-[var(--page-top-spacing)] sm:px-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Workout Timer
        </p>
        <p className="mt-3 text-sm text-muted-foreground">{greeting}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Ready to train?
        </h1>
      </div>
      <Link
        href="/settings"
        aria-label="Settings"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <IconSettings />
      </Link>
    </header>
  );
}
