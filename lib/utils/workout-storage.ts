import type { Workout } from "@/lib/types/workout";
import { sampleWorkouts } from "@/lib/data/sample-workouts";
import { safeGetItem, safeSetItem, subscribeToStorageKeys } from "@/lib/utils/safe-storage";

const CUSTOM_KEY = "workout-timer:custom-workouts";
const DELETED_KEY = "workout-timer:deleted-workout-ids";

export type WorkoutInput = Omit<Workout, "id" | "createdAt">;

interface StoredState {
  customWorkouts: Workout[];
  deletedIds: string[];
}

function isValidWorkout(value: unknown): value is Workout {
  if (!value || typeof value !== "object") return false;
  const workout = value as Partial<Workout>;
  return (
    typeof workout.id === "string" &&
    typeof workout.name === "string" &&
    typeof workout.createdAt === "string" &&
    Array.isArray(workout.exercises) &&
    workout.exercises.every(
      (exercise) =>
        exercise &&
        typeof exercise === "object" &&
        typeof exercise.name === "string" &&
        typeof exercise.sets === "number" &&
        Number.isFinite(exercise.sets) &&
        Array.isArray(exercise.intervals)
    )
  );
}

function parseArray(raw: string | null): unknown[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Saved data is user-controlled (and may come from an older app version), so
// anything that isn't a well-formed workout is skipped instead of crashing
// the workout list.
function readState(): StoredState {
  if (typeof window === "undefined") {
    return { customWorkouts: [], deletedIds: [] };
  }

  return {
    customWorkouts: parseArray(safeGetItem(CUSTOM_KEY)).filter(isValidWorkout),
    deletedIds: parseArray(safeGetItem(DELETED_KEY)).filter((id): id is string => typeof id === "string"),
  };
}

function computeMerged(state: StoredState): Workout[] {
  const overridesById = new Map(state.customWorkouts.map((workout) => [workout.id, workout]));
  const deletedSet = new Set(state.deletedIds);
  const sampleIds = new Set(sampleWorkouts.map((workout) => workout.id));

  const merged: Workout[] = [];
  for (const sample of sampleWorkouts) {
    if (deletedSet.has(sample.id)) continue;
    merged.push(overridesById.get(sample.id) ?? sample);
  }

  const newWorkouts = state.customWorkouts
    .filter((workout) => !sampleIds.has(workout.id) && !deletedSet.has(workout.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return [...newWorkouts, ...merged];
}

let cachedRawCustom: string | null = null;
let cachedRawDeleted: string | null = null;
let cachedMerged: Workout[] = sampleWorkouts;

function refreshCacheIfNeeded(): Workout[] {
  if (typeof window === "undefined") return cachedMerged;

  const rawCustom = safeGetItem(CUSTOM_KEY);
  const rawDeleted = safeGetItem(DELETED_KEY);

  if (rawCustom === cachedRawCustom && rawDeleted === cachedRawDeleted) {
    return cachedMerged;
  }

  cachedRawCustom = rawCustom;
  cachedRawDeleted = rawDeleted;
  cachedMerged = computeMerged(readState());
  return cachedMerged;
}

function writeState(state: StoredState): void {
  if (typeof window === "undefined") return;

  const rawCustom = JSON.stringify(state.customWorkouts);
  const rawDeleted = JSON.stringify(state.deletedIds);

  // Persistence is best-effort only (storage may be unavailable, blocked, or
  // full) — keep going with the in-memory state below so the UI still
  // reflects the change for this session even if it can't be saved.
  safeSetItem(CUSTOM_KEY, rawCustom);
  safeSetItem(DELETED_KEY, rawDeleted);

  cachedRawCustom = rawCustom;
  cachedRawDeleted = rawDeleted;
  cachedMerged = computeMerged(state);

  emitChange();
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeToWorkouts(listener: Listener): () => void {
  listeners.add(listener);
  const unsubscribeStorage = subscribeToStorageKeys([CUSTOM_KEY, DELETED_KEY], listener);
  return () => {
    listeners.delete(listener);
    unsubscribeStorage();
  };
}

export function getWorkoutsSnapshot(): Workout[] {
  return refreshCacheIfNeeded();
}

export function getWorkoutsServerSnapshot(): Workout[] {
  return sampleWorkouts;
}

export function getWorkouts(): Workout[] {
  return refreshCacheIfNeeded();
}

export function getWorkoutById(id: string): Workout | undefined {
  return getWorkouts().find((workout) => workout.id === id);
}

function slugify(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "workout"
  );
}

function generateWorkoutId(name: string): string {
  const base = slugify(name);
  const existingIds = new Set([...sampleWorkouts, ...readState().customWorkouts].map((workout) => workout.id));

  let candidate = base;
  let suffix = 1;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function createWorkout(input: WorkoutInput): Workout {
  const state = readState();
  const workout: Workout = {
    ...input,
    id: generateWorkoutId(input.name),
    createdAt: new Date().toISOString(),
  };

  writeState({
    customWorkouts: [...state.customWorkouts, workout],
    deletedIds: state.deletedIds,
  });

  return workout;
}

export function updateWorkout(id: string, input: WorkoutInput): Workout {
  const state = readState();
  const existing = getWorkoutById(id);
  const workout: Workout = {
    ...input,
    id,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };

  writeState({
    customWorkouts: [...state.customWorkouts.filter((item) => item.id !== id), workout],
    deletedIds: state.deletedIds,
  });

  return workout;
}

export function deleteWorkout(id: string): void {
  const state = readState();
  writeState({
    customWorkouts: state.customWorkouts.filter((item) => item.id !== id),
    deletedIds: state.deletedIds.includes(id) ? state.deletedIds : [...state.deletedIds, id],
  });
}
