"use client";

import { PageHeader } from "@/components/shared/page-header";
import { WorkoutForm } from "@/components/workouts/workout-form";
import { WorkoutNotFound } from "@/components/workouts/workout-not-found";
import { useWorkoutById } from "@/lib/utils/use-workouts";
import { LoadingState } from "@/components/shared/loading-state";
import { useHydrated } from "@/lib/utils/use-hydrated";

interface WorkoutEditViewProps {
  id: string;
}

export function WorkoutEditView({ id }: WorkoutEditViewProps) {
  const workout = useWorkoutById(id);
  const hydrated = useHydrated();

  // The form copies the workout into its own state once, on mount, so it must
  // not mount until saved edits have been read (otherwise a refreshed edit page
  // would show, and could save over, the original preset values).
  if (!hydrated) {
    return <LoadingState label="Loading workout" />;
  }

  if (!workout) {
    return <WorkoutNotFound />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Edit Workout" backHref={`/workouts/${workout.id}`} />
      <WorkoutForm mode="edit" initialWorkout={workout} />
    </div>
  );
}
