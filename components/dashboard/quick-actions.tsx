import Link from "next/link";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { IconGrid, IconPlus, IconTimer } from "@/components/ui/icons";

const actions = [
  { label: "Create Workout", icon: IconPlus, href: "/workouts/new" },
  { label: "Quick Timer", icon: IconTimer, href: "/quick-timer" },
  { label: "Presets", icon: IconGrid, href: "/presets" },
];

export function QuickActions() {
  return (
    <section className="px-5 sm:px-6">
      <SectionHeading title="Quick Actions" />
      <div className="grid grid-cols-3 gap-3">
        {actions.map(({ label, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="flex flex-col items-center gap-2 rounded-card border border-border bg-surface px-3 py-4 text-center transition-all duration-150 hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-xs font-medium text-foreground">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
