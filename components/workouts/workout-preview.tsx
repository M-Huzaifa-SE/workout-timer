import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconPlay } from "@/components/ui/icons";
import type { Workout } from "@/lib/types/workout";
import { formatDuration, formatSeconds, getModeLabel, getWorkRestSeconds, getWorkoutDurationSeconds } from "@/lib/utils/workout-format";

interface WorkoutPreviewProps {
  workout: Workout;
}

export function WorkoutPreview({ workout }: WorkoutPreviewProps) {
  const totalSeconds = getWorkoutDurationSeconds(workout);

  return (
    <div className="flex flex-col gap-6 px-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
          {getModeLabel(workout.mode)}
        </span>
        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
          {workout.exercises.length} {workout.exercises.length === 1 ? "exercise" : "exercises"}
        </span>
        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
          ~{formatDuration(totalSeconds)}
        </span>
      </div>

      {workout.description ? <p className="text-sm text-muted-foreground">{workout.description}</p> : null}

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Exercises</h2>
        <div className="flex flex-col gap-3">
          {workout.exercises.map((exercise, index) => {
            const { work, rest } = getWorkRestSeconds(exercise);
            return (
              <Card key={exercise.id} className="flex items-center gap-4 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background text-sm font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">{exercise.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatSeconds(work)} work · {formatSeconds(rest)} rest · {exercise.sets} sets
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Link href={`/workouts/${workout.id}/session`} className={buttonVariants({ size: "lg", className: "w-full" })}>
        <IconPlay className="h-4 w-4" />
        Start Workout
      </Link>
    </div>
  );
}
