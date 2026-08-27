"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { useHistory } from "@/lib/utils/use-history";
import { getTodayProgress } from "@/lib/utils/progress-utils";
import { formatDuration } from "@/lib/utils/workout-format";

export function DailyProgress() {
  const records = useHistory();
  const summary = useMemo(() => getTodayProgress(records), [records]);

  return (
    <section className="px-5 sm:px-6">
      <SectionHeading title="Today's Progress" />
      <Card className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-2xl font-semibold tabular-nums text-foreground">
              {formatDuration(summary.totalDurationSeconds)}
            </p>
            <p className="text-xs text-muted-foreground">Workout time today</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums text-foreground">{summary.workoutsCompleted}</p>
            <p className="text-xs text-muted-foreground">Completed workouts</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums text-foreground">{summary.totalExercisesCompleted}</p>
            <p className="text-xs text-muted-foreground">Exercises completed</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums text-foreground">{summary.totalSetsCompleted}</p>
            <p className="text-xs text-muted-foreground">Sets completed</p>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
          <div className="h-full w-0 rounded-full bg-primary" />
        </div>
      </Card>
    </section>
  );
}
