import Link from "next/link";
import { Card } from "@/components/ui/card";
import { IconPlay } from "@/components/ui/icons";
import { WorkoutCardMenu } from "@/components/workouts/workout-card-menu";
import type { Workout } from "@/lib/types/workout";
import { formatDuration, formatSeconds, getModeLabel, getWorkRestSeconds, getWorkoutDurationSeconds } from "@/lib/utils/workout-format";

interface WorkoutCardProps {
  workout: Workout;
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  const singleExercise = workout.exercises.length === 1 ? workout.exercises[0] : null;

  return (
    <Card className="relative flex items-center gap-4 p-4 transition-colors duration-150 hover:bg-surface-hover">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link href={`/workouts/${workout.id}`} className="truncate text-base font-semibold text-foreground after:absolute after:inset-0">
            {workout.name}
          </Link>
          <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {getModeLabel(workout.mode)}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {singleExercise ? (
            <>
              {formatSeconds(getWorkRestSeconds(singleExercise).work)} work ·{" "}
              {formatSeconds(getWorkRestSeconds(singleExercise).rest)} rest · {singleExercise.sets} sets
            </>
          ) : (
            <>
              {workout.exercises.length} exercises · ~{formatDuration(getWorkoutDurationSeconds(workout))}
            </>
          )}
        </p>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-1">
        <WorkoutCardMenu workoutId={workout.id} workoutName={workout.name} />
        <Link
          href={`/workouts/${workout.id}`}
          aria-label={`Start ${workout.name}`}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-150 hover:bg-primary/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <IconPlay className="h-4 w-4" />
        </Link>
      </div>
    </Card>
  );
}
