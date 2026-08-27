"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { IconHistory } from "@/components/ui/icons";
import { useHistory } from "@/lib/utils/use-history";
import { formatHistoryTimestamp } from "@/lib/utils/progress-utils";
import { formatDuration } from "@/lib/utils/workout-format";

export function HistoryList() {
  const records = useHistory();

  if (records.length === 0) {
    return (
      <EmptyState
        icon={<IconHistory className="h-7 w-7" />}
        title="No workouts yet"
        description="Complete your first workout and your progress will appear here."
        action={
          <Link href="/workouts" className={buttonVariants({ size: "md" })}>
            Start a Workout
          </Link>
        }
      />
    );
  }

  return (
    <section className="flex flex-1 flex-col px-5 sm:px-6">
      <SectionHeading title="Recent Workouts" />
      <div className="flex flex-col gap-3">
        {records.map((record) => (
          <Card key={record.id} className="p-4">
            <h3 className="truncate text-sm font-semibold text-foreground">{record.workoutName}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{formatHistoryTimestamp(record.completedAt)}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {formatDuration(record.durationSeconds)} · {record.exercisesCompleted}{" "}
              {record.exercisesCompleted === 1 ? "exercise" : "exercises"} · {record.setsCompleted}{" "}
              {record.setsCompleted === 1 ? "set" : "sets"}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
