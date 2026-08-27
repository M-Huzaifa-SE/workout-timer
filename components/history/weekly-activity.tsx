"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { useHistory } from "@/lib/utils/use-history";
import { getWeeklyActivity } from "@/lib/utils/progress-utils";
import { cn } from "@/lib/utils/cn";

export function WeeklyActivity() {
  const records = useHistory();
  const days = useMemo(() => getWeeklyActivity(records), [records]);

  return (
    <section className="px-5 sm:px-6">
      <SectionHeading title="This Week" />
      <Card className="flex items-center justify-between p-5">
        {days.map((day) => (
          <div key={day.dateKey} className="flex flex-col items-center gap-2">
            <span
              className={cn(
                "text-[11px] font-medium",
                day.isToday ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {day.label}
            </span>
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                day.workoutsCompleted > 0 ? "bg-primary" : "bg-border",
                day.isToday && "ring-2 ring-primary/30 ring-offset-2 ring-offset-surface"
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                "text-[10px] tabular-nums",
                day.workoutsCompleted > 0 ? "text-foreground" : "text-transparent"
              )}
            >
              {day.workoutsCompleted}
            </span>
          </div>
        ))}
      </Card>
    </section>
  );
}
