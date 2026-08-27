"use client";

import Link from "next/link";
import { WorkoutCard } from "@/components/workouts/workout-card";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconDumbbell } from "@/components/ui/icons";
import { useWorkouts } from "@/lib/utils/use-workouts";

interface WorkoutCollectionProps {
  limit?: number;
}

export function WorkoutCollection({ limit }: WorkoutCollectionProps) {
  const workouts = useWorkouts();
  const visible = typeof limit === "number" ? workouts.slice(0, limit) : workouts;

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon={<IconDumbbell className="h-7 w-7" />}
        title="No Workouts Yet"
        description="Create your first workout and start training."
        action={
          <Link href="/workouts/new" className={buttonVariants({ size: "md" })}>
            Create Workout
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {visible.map((workout) => (
        <WorkoutCard key={workout.id} workout={workout} />
      ))}
    </div>
  );
}
