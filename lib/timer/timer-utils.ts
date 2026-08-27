import type { Workout } from "@/lib/types/workout";
import type { TimelineStep, TimerState } from "@/lib/timer/timer-types";
import { getWorkRestSeconds } from "@/lib/utils/workout-format";

const DEFAULT_READY_SECONDS = 3;

function buildReadyStep(readySeconds: number, totalExercises: number): TimelineStep[] {
  if (readySeconds <= 0) return [];
  return [
    {
      type: "ready",
      durationSeconds: readySeconds,
      exerciseIndex: null,
      exerciseName: null,
      setNumber: null,
      totalSets: null,
      totalExercises,
    },
  ];
}

interface ExerciseStepsInput {
  exerciseIndex: number;
  exerciseName: string | null;
  totalExercises: number;
  workSeconds: number;
  restSeconds: number;
  sets: number;
  isLastExercise: boolean;
}

function buildExerciseSteps(input: ExerciseStepsInput): TimelineStep[] {
  const steps: TimelineStep[] = [];

  for (let set = 1; set <= input.sets; set++) {
    steps.push({
      type: "work",
      durationSeconds: input.workSeconds,
      exerciseIndex: input.exerciseIndex,
      exerciseName: input.exerciseName,
      setNumber: set,
      totalSets: input.sets,
      totalExercises: input.totalExercises,
    });

    const isLastSetOverall = input.isLastExercise && set === input.sets;
    if (input.restSeconds > 0 && !isLastSetOverall) {
      steps.push({
        type: "rest",
        durationSeconds: input.restSeconds,
        exerciseIndex: input.exerciseIndex,
        exerciseName: input.exerciseName,
        setNumber: set,
        totalSets: input.sets,
        totalExercises: input.totalExercises,
      });
    }
  }

  return steps;
}

export function createWorkoutTimeline(workout: Workout, options?: { readySeconds?: number }): TimelineStep[] {
  const readySeconds = options?.readySeconds ?? DEFAULT_READY_SECONDS;
  const totalExercises = workout.exercises.length;
  const steps = buildReadyStep(readySeconds, totalExercises);

  workout.exercises.forEach((exercise, exerciseIndex) => {
    const { work, rest } = getWorkRestSeconds(exercise);
    steps.push(
      ...buildExerciseSteps({
        exerciseIndex,
        exerciseName: exercise.name,
        totalExercises,
        workSeconds: work,
        restSeconds: rest,
        sets: exercise.sets,
        isLastExercise: exerciseIndex === totalExercises - 1,
      })
    );
  });

  return steps;
}

export interface QuickTimerConfig {
  workSeconds: number;
  restSeconds: number;
  rounds: number;
  readySeconds?: number;
}

export function createQuickTimerTimeline(config: QuickTimerConfig): TimelineStep[] {
  const readySeconds = config.readySeconds ?? DEFAULT_READY_SECONDS;
  const steps = buildReadyStep(readySeconds, 1);

  steps.push(
    ...buildExerciseSteps({
      exerciseIndex: 0,
      exerciseName: null,
      totalExercises: 1,
      workSeconds: config.workSeconds,
      restSeconds: config.restSeconds,
      sets: config.rounds,
      isLastExercise: true,
    })
  );

  return steps;
}

export function summarizeTimeline(timeline: TimelineStep[]) {
  const workSteps = timeline.filter((step) => step.type === "work");
  const exerciseIndexes = new Set(
    workSteps.map((step) => step.exerciseIndex).filter((index): index is number => index !== null)
  );
  return {
    setsCompleted: workSteps.length,
    exercisesCompleted: exerciseIndexes.size,
  };
}

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function getPhaseLabel(state: TimerState): string {
  switch (state) {
    case "ready":
      return "Get Ready";
    case "work":
      return "Work";
    case "rest":
      return "Rest";
    case "paused":
      return "Paused";
    case "awaiting-rest":
      return "Ready for Rest";
    case "completed":
      return "Complete";
    default:
      return "";
  }
}
