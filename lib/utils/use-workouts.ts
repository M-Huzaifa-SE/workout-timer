"use client";

import { useSyncExternalStore } from "react";
import type { Workout } from "@/lib/types/workout";
import { getWorkoutsServerSnapshot, getWorkoutsSnapshot, subscribeToWorkouts } from "@/lib/utils/workout-storage";

export function useWorkouts(): Workout[] {
  return useSyncExternalStore(subscribeToWorkouts, getWorkoutsSnapshot, getWorkoutsServerSnapshot);
}

export function useWorkoutById(id: string): Workout | undefined {
  const workouts = useWorkouts();
  return workouts.find((workout) => workout.id === id);
}
