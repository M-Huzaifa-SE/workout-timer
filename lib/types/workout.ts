export type IntervalKind = "work" | "rest";

export interface Interval {
  id: string;
  kind: IntervalKind;
  durationSeconds: number;
  label?: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  intervals: Interval[];
}

export type WorkoutMode = "tabata" | "hiit" | "emom" | "amrap" | "custom";

export interface Workout {
  id: string;
  name: string;
  mode: WorkoutMode;
  description?: string;
  exercises: Exercise[];
  createdAt: string;
}
