"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { WorkoutPreview } from "@/components/workouts/workout-preview";
import { WorkoutNotFound } from "@/components/workouts/workout-not-found";
import { useWorkoutById } from "@/lib/utils/use-workouts";
import { LoadingState } from "@/components/shared/loading-state";
import { useHydrated } from "@/lib/utils/use-hydrated";

interface WorkoutDetailViewProps {
  id: string;
}

export function WorkoutDetailView({ id }: WorkoutDetailViewProps) {
  const workout = useWorkoutById(id);
  const hydrated = useHydrated();

  if (!hydrated) {
    return <LoadingState label="Loading workout" />;
  }

  if (!workout) {
    return <WorkoutNotFound />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={workout.name}
        backHref="/workouts"
        action={
          <Link
            href={`/workouts/${workout.id}/edit`}
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Edit
          </Link>
        }
      />
      <WorkoutPreview workout={workout} />
    </div>
  );
}
