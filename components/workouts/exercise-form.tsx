"use client";

import { IconChevronDown, IconChevronUp, IconTrash } from "@/components/ui/icons";
import { MAX_INTERVAL_SECONDS, MAX_REPEAT_COUNT } from "@/lib/timer/timer-limits";

export interface ExerciseDraft {
  id: string;
  name: string;
  workSeconds: string;
  restSeconds: string;
  sets: string;
}

interface ExerciseFormRowProps {
  exercise: ExerciseDraft;
  index: number;
  canRemove: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  errors: Record<string, string>;
  onChange: (patch: Partial<ExerciseDraft>) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const fieldClasses =
  "w-full rounded-control border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ExerciseFormRow({
  exercise,
  index,
  canRemove,
  canMoveUp,
  canMoveDown,
  errors,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: ExerciseFormRowProps) {
  return (
    <div className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="mt-2 text-xs font-semibold text-muted-foreground">Exercise {index + 1}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            aria-label="Move exercise up"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <IconChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            aria-label="Move exercise down"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <IconChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label="Remove exercise"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-danger disabled:pointer-events-none disabled:opacity-30"
          >
            <IconTrash className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-foreground">Exercise Name</span>
          <input
            value={exercise.name}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="e.g. Push-Up"
            className={fieldClasses}
          />
          {errors[`exercise-${index}-name`] ? (
            <span className="text-xs text-danger">{errors[`exercise-${index}-name`]}</span>
          ) : null}
        </label>

        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Work (sec)</span>
            <input
              type="number"
              min={1}
              max={MAX_INTERVAL_SECONDS}
              value={exercise.workSeconds}
              onChange={(event) => onChange({ workSeconds: event.target.value })}
              className={fieldClasses}
            />
            {errors[`exercise-${index}-work`] ? (
              <span className="text-xs text-danger">{errors[`exercise-${index}-work`]}</span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Rest (sec)</span>
            <input
              type="number"
              min={0}
              max={MAX_INTERVAL_SECONDS}
              value={exercise.restSeconds}
              onChange={(event) => onChange({ restSeconds: event.target.value })}
              className={fieldClasses}
            />
            {errors[`exercise-${index}-rest`] ? (
              <span className="text-xs text-danger">{errors[`exercise-${index}-rest`]}</span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Sets</span>
            <input
              type="number"
              min={1}
              max={MAX_REPEAT_COUNT}
              value={exercise.sets}
              onChange={(event) => onChange({ sets: event.target.value })}
              className={fieldClasses}
            />
            {errors[`exercise-${index}-sets`] ? (
              <span className="text-xs text-danger">{errors[`exercise-${index}-sets`]}</span>
            ) : null}
          </label>
        </div>
      </div>
    </div>
  );
}
