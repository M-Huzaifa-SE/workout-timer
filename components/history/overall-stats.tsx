"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { useHistory } from "@/lib/utils/use-history";
import { formatTotalDuration, getOverallStats } from "@/lib/utils/progress-utils";

export function OverallStats() {
  const records = useHistory();
  const stats = useMemo(() => getOverallStats(records), [records]);

  return (
    <section className="px-5 sm:px-6">
      <SectionHeading title="Your Stats" />
      <Card className="grid grid-cols-2 gap-4 p-5">
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {stats.currentStreak} {stats.currentStreak === 1 ? "Day" : "Days"}
          </p>
          <p className="text-xs text-muted-foreground">Current streak</p>
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">{stats.totalWorkouts}</p>
          <p className="text-xs text-muted-foreground">Total workouts</p>
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {formatTotalDuration(stats.totalDurationSeconds)}
          </p>
          <p className="text-xs text-muted-foreground">Total time</p>
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">{stats.totalSetsCompleted}</p>
          <p className="text-xs text-muted-foreground">Sets completed</p>
        </div>
      </Card>
    </section>
  );
}
