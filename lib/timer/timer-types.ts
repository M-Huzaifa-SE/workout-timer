export type TimelinePhaseType = "ready" | "work" | "rest";

export interface TimelineStep {
  type: TimelinePhaseType;
  durationSeconds: number;
  exerciseIndex: number | null;
  exerciseName: string | null;
  setNumber: number | null;
  totalSets: number | null;
  totalExercises: number;
}

export type TimerState = "idle" | "ready" | "work" | "rest" | "paused" | "awaiting-rest" | "completed";
