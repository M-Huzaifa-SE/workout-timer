"use client";

import { useMemo } from "react";
import { SessionView } from "@/components/session/session-view";
import { WorkoutNotFound } from "@/components/workouts/workout-not-found";
import { useWorkoutById } from "@/lib/utils/use-workouts";
import { useCountdownEnabled } from "@/lib/utils/use-countdown-enabled";
import { createWorkoutTimeline } from "@/lib/timer/timer-utils";
import { LoadingState } from "@/components/shared/loading-state";
import { useHydrated } from "@/lib/utils/use-hydrated";

interface WorkoutSessionLoaderProps {
  id: string;
}

export function WorkoutSessionLoader({ id }: WorkoutSessionLoaderProps) {
  const workout = useWorkoutById(id);
  const [countdownEnabled] = useCountdownEnabled();
  const hydrated = useHydrated();
  const timeline = useMemo(
    () => (workout ? createWorkoutTimeline(workout, { readySeconds: countdownEnabled ? 3 : 0 }) : []),
    [workout, countdownEnabled]
  );

  // The session freezes its timeline on mount, so it waits until saved
  // workouts and the countdown setting have been read.
  if (!hydrated) {
    return <LoadingState label="Loading workout" />;
  }

  if (!workout) {
    return <WorkoutNotFound />;
  }

  return (
    <SessionView sessionKey={`workout:${workout.id}`} timeline={timeline} sessionTitle={workout.name} exitHref="/" />
  );
}
