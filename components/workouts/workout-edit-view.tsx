"use client";

import { PageHeader } from "@/components/shared/page-header";
import { WorkoutForm } from "@/components/workouts/workout-form";
import { WorkoutNotFound } from "@/components/workouts/workout-not-found";
import { useWorkoutById } from "@/lib/utils/use-workouts";

interface WorkoutEditViewProps {
  id: string;
}

export function WorkoutEditView({ id }: WorkoutEditViewProps) {
  const workout = useWorkoutById(id);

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
