import { safeGetItem, safeRemoveItem, safeSetItem, subscribeToStorageKeys } from "@/lib/utils/safe-storage";

export interface HistoryRecord {
  id: string;
  workoutName: string;
  completedAt: string;
  durationSeconds: number;
  exercisesCompleted: number;
  setsCompleted: number;
}

const HISTORY_KEY = "workout-timer:history";
const MAX_RECORDS = 50;

let cachedRaw: string | null = null;
let cachedRecords: HistoryRecord[] = [];

function safeNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

// Older or corrupted localStorage entries may be missing fields or have the
// wrong types; coerce them to safe defaults so a stale record can't crash
// history/progress rendering.
function normalizeRecord(raw: unknown): HistoryRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Partial<HistoryRecord>;
  if (typeof record.id !== "string" || typeof record.completedAt !== "string") return null;
  if (Number.isNaN(new Date(record.completedAt).getTime())) return null;

  return {
    id: record.id,
    workoutName: typeof record.workoutName === "string" && record.workoutName ? record.workoutName : "Workout",
    completedAt: record.completedAt,
    durationSeconds: safeNumber(record.durationSeconds),
    exercisesCompleted: safeNumber(record.exercisesCompleted),
    setsCompleted: safeNumber(record.setsCompleted),
  };
}

function readRecords(): HistoryRecord[] {
  if (typeof window === "undefined") return cachedRecords;
  const raw = safeGetItem(HISTORY_KEY);
  if (raw === cachedRaw) return cachedRecords;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedRecords = Array.isArray(parsed)
      ? parsed.map(normalizeRecord).filter((record): record is HistoryRecord => record !== null)
      : [];
  } catch {
    cachedRecords = [];
  }
  return cachedRecords;
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeToHistory(listener: Listener): () => void {
  listeners.add(listener);
  const unsubscribeStorage = subscribeToStorageKeys([HISTORY_KEY], listener);
  return () => {
    listeners.delete(listener);
    unsubscribeStorage();
  };
}

export function getHistorySnapshot(): HistoryRecord[] {
  return readRecords();
}

export function getHistoryServerSnapshot(): HistoryRecord[] {
  return cachedRecords;
}

export function addHistoryRecord(record: HistoryRecord): void {
  if (typeof window === "undefined") return;
  const next = [record, ...readRecords()].slice(0, MAX_RECORDS);
  const raw = JSON.stringify(next);
  // History persistence is best-effort only; the in-memory copy still updates.
  safeSetItem(HISTORY_KEY, raw);
  cachedRaw = raw;
  cachedRecords = next;
  emitChange();
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  safeRemoveItem(HISTORY_KEY);
  cachedRaw = null;
  cachedRecords = [];
  emitChange();
}
