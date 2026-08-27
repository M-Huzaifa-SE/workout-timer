import { MAX_INTERVAL_SECONDS, MAX_REPEAT_COUNT } from "@/lib/timer/timer-limits";

const DEFAULT_WORK_SECONDS = 30;
const DEFAULT_REST_SECONDS = 15;
const DEFAULT_ROUNDS = 8;

export interface RawQuickTimerParams {
  name?: string;
  work?: string;
  rest?: string;
  rounds?: string;
}

export interface QuickTimerParams {
  name: string;
  workSeconds: number;
  restSeconds: number;
  rounds: number;
}

// Query-string values come from the URL, which a user can edit by hand —
// unlike the Quick Timer form, they've had no chance to pass validation.
// Anything malformed, non-finite, negative, or below the field's own
// minimum (e.g. 0 rounds) falls back to a sensible default rather than
// producing a degenerate or instantly-completed timeline.
function sanitizeCount(value: string | undefined, min: number, max: number, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;

  const rounded = Math.round(parsed);
  if (rounded < min) return fallback;
  return Math.min(rounded, max);
}

export function sanitizeQuickTimerParams(params: RawQuickTimerParams): QuickTimerParams {
  return {
    name: params.name?.trim() || "Quick Timer",
    workSeconds: sanitizeCount(params.work, 1, MAX_INTERVAL_SECONDS, DEFAULT_WORK_SECONDS),
    restSeconds: sanitizeCount(params.rest, 0, MAX_INTERVAL_SECONDS, DEFAULT_REST_SECONDS),
    rounds: sanitizeCount(params.rounds, 1, MAX_REPEAT_COUNT, DEFAULT_ROUNDS),
  };
}
