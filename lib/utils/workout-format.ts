import type { Exercise, Workout, WorkoutMode } from "@/lib/types/workout";

export function getWorkRestSeconds(exercise: Exercise) {
  const work = exercise.intervals.find((interval) => interval.kind === "work")?.durationSeconds ?? 0;
  const rest = exercise.intervals.find((interval) => interval.kind === "rest")?.durationSeconds ?? 0;
  return { work, rest };
}

export function formatSeconds(totalSeconds: number): string {
  return `${totalSeconds} sec`;
}

export function getExerciseDurationSeconds(exercise: Exercise): number {
  const { work, rest } = getWorkRestSeconds(exercise);
  return (work + rest) * exercise.sets;
}

export function getWorkoutDurationSeconds(workout: Workout): number {
  return workout.exercises.reduce((total, exercise) => total + getExerciseDurationSeconds(exercise), 0);
}

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  return minutes < 1 ? `${totalSeconds} sec` : `${minutes} min`;
}

export const workoutModeOptions: { value: WorkoutMode; label: string }[] = [
  { value: "custom", label: "Circuit" },
  { value: "hiit", label: "HIIT" },
  { value: "tabata", label: "Tabata" },
  { value: "emom", label: "EMOM" },
  { value: "amrap", label: "AMRAP" },
];

export function getModeLabel(mode: WorkoutMode): string {
  return workoutModeOptions.find((option) => option.value === mode)?.label ?? mode;
}
