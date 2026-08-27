"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconPlus } from "@/components/ui/icons";
import { ExerciseFormRow, type ExerciseDraft } from "@/components/workouts/exercise-form";
import { cn } from "@/lib/utils/cn";
import type { Workout, WorkoutMode } from "@/lib/types/workout";
import { getWorkRestSeconds, workoutModeOptions } from "@/lib/utils/workout-format";
import { createWorkout, updateWorkout } from "@/lib/utils/workout-storage";
import { MAX_INTERVAL_SECONDS, MAX_REPEAT_COUNT } from "@/lib/timer/timer-limits";

interface WorkoutFormProps {
  mode: "create" | "edit";
  initialWorkout?: Workout;
}

const inputClasses =
  "w-full rounded-control border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-foreground">{label}</span>
      {children}
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </label>
  );
}

export function WorkoutForm({ mode, initialWorkout }: WorkoutFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialWorkout);

  const [name, setName] = useState(initialWorkout?.name ?? "");
  const [workoutType, setWorkoutType] = useState<WorkoutMode>(initialWorkout?.mode ?? "custom");
  const [description, setDescription] = useState(initialWorkout?.description ?? "");
  const [exercises, setExercises] = useState<ExerciseDraft[]>(() =>
    initialWorkout
      ? initialWorkout.exercises.map((exercise) => {
          const { work, rest } = getWorkRestSeconds(exercise);
          return {
            id: exercise.id,
            name: exercise.name,
            workSeconds: String(work),
            restSeconds: String(rest),
            sets: String(exercise.sets),
          };
        })
      : [{ id: "exercise-draft-1", name: "", workSeconds: "30", restSeconds: "15", sets: "3" }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateExercise(id: string, patch: Partial<ExerciseDraft>) {
    setExercises((current) => current.map((exercise) => (exercise.id === id ? { ...exercise, ...patch } : exercise)));
  }

  function addExercise() {
    setExercises((current) => [
      ...current,
      { id: crypto.randomUUID(), name: "", workSeconds: "30", restSeconds: "15", sets: "3" },
    ]);
  }

  function removeExercise(id: string) {
    setExercises((current) => (current.length > 1 ? current.filter((exercise) => exercise.id !== id) : current));
  }

  function moveExercise(index: number, direction: -1 | 1) {
    setExercises((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function validate(): Record<string, string> {
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Workout name is required.";
    if (exercises.length === 0) nextErrors.exercises = "At least one exercise is required.";

    exercises.forEach((exercise, index) => {
      if (!exercise.name.trim()) {
        nextErrors[`exercise-${index}-name`] = "Exercise name is required.";
      }
      const work = Number(exercise.workSeconds);
      if (!Number.isFinite(work) || work <= 0) {
        nextErrors[`exercise-${index}-work`] = "Work duration must be greater than 0.";
      } else if (work > MAX_INTERVAL_SECONDS) {
        nextErrors[`exercise-${index}-work`] = `Work duration must be ${MAX_INTERVAL_SECONDS} seconds or less.`;
      }

      const rest = Number(exercise.restSeconds);
      if (!Number.isFinite(rest) || rest < 0) {
        nextErrors[`exercise-${index}-rest`] = "Rest duration cannot be negative.";
      } else if (rest > MAX_INTERVAL_SECONDS) {
        nextErrors[`exercise-${index}-rest`] = `Rest duration must be ${MAX_INTERVAL_SECONDS} seconds or less.`;
      }

      const sets = Number(exercise.sets);
      if (!Number.isFinite(sets) || sets < 1) {
        nextErrors[`exercise-${index}-sets`] = "Sets must be at least 1.";
      } else if (sets > MAX_REPEAT_COUNT) {
        nextErrors[`exercise-${index}-sets`] = `Sets must be ${MAX_REPEAT_COUNT} or less.`;
      }
    });

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      name: name.trim(),
      mode: workoutType,
      description: description.trim() || undefined,
      exercises: exercises.map((exercise) => ({
        id: exercise.id,
        name: exercise.name.trim(),
        sets: Number(exercise.sets),
        intervals: [
          { id: `${exercise.id}-work`, kind: "work" as const, durationSeconds: Number(exercise.workSeconds) },
          { id: `${exercise.id}-rest`, kind: "rest" as const, durationSeconds: Number(exercise.restSeconds) },
        ],
      })),
    };

    if (isEdit && initialWorkout) {
      updateWorkout(initialWorkout.id, payload);
      router.push(`/workouts/${initialWorkout.id}`);
    } else {
      createWorkout(payload);
      router.push("/workouts");
    }
  }

  const cancelHref = isEdit && initialWorkout ? `/workouts/${initialWorkout.id}` : "/workouts";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-5 sm:px-6" noValidate>
      <Card className="flex flex-col gap-4 p-5">
        <Field label="Workout Name" error={errors.name}>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Morning HIIT"
            className={inputClasses}
          />
        </Field>

        <Field label="Workout Type">
          <select
            value={workoutType}
            onChange={(event) => setWorkoutType(event.target.value as WorkoutMode)}
            className={inputClasses}
          >
            {workoutModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Description (optional)">
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            placeholder="What is this workout for?"
            className={cn(inputClasses, "resize-none")}
          />
        </Field>
      </Card>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Exercises</h2>
          {errors.exercises ? <span className="text-xs text-danger">{errors.exercises}</span> : null}
        </div>

        <div className="flex flex-col gap-3">
          {exercises.map((exercise, index) => (
            <ExerciseFormRow
              key={exercise.id}
              exercise={exercise}
              index={index}
              canRemove={exercises.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < exercises.length - 1}
              errors={errors}
              onChange={(patch) => updateExercise(exercise.id, patch)}
              onRemove={() => removeExercise(exercise.id)}
              onMoveUp={() => moveExercise(index, -1)}
              onMoveDown={() => moveExercise(index, 1)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addExercise}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-card border border-dashed border-border py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <IconPlus className="h-4 w-4" />
          Add Exercise
        </button>
      </div>

      <div className="flex gap-3 pb-4">
        <Link href={cancelHref} className={buttonVariants({ variant: "secondary", size: "lg", className: "flex-1" })}>
          Cancel
        </Link>
        <Button type="submit" size="lg" className="flex-1">
          Save Workout
        </Button>
      </div>
    </form>
  );
}
