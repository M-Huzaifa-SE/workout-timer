"use client";

import { useMemo } from "react";
import { SessionView } from "@/components/session/session-view";
import { WorkoutNotFound } from "@/components/workouts/workout-not-found";
import { useWorkoutById } from "@/lib/utils/use-workouts";
import { useCountdownEnabled } from "@/lib/utils/use-countdown-enabled";
import { createWorkoutTimeline } from "@/lib/timer/timer-utils";

interface WorkoutSessionLoaderProps {
  id: string;
}

export function WorkoutSessionLoader({ id }: WorkoutSessionLoaderProps) {
  const workout = useWorkoutById(id);
  const [countdownEnabled] = useCountdownEnabled();
  const timeline = useMemo(
    () => (workout ? createWorkoutTimeline(workout, { readySeconds: countdownEnabled ? 3 : 0 }) : []),
    [workout, countdownEnabled]
  );

  if (!workout) {
    return <WorkoutNotFound />;
  }

  return (
    <SessionView sessionKey={`workout:${workout.id}`} timeline={timeline} sessionTitle={workout.name} exitHref="/" />
  );
}
