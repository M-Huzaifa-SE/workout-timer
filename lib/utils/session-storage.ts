import type { TimerRuntimeState } from "@/lib/timer/timer-machine";
import { safeGetItem, safeRemoveItem, safeSetItem } from "@/lib/utils/safe-storage";

export interface PersistedSession {
  sessionKey: string;
  // Identifies the exact phase sequence the runtime was built against. A
  // session is only restored when this still matches, so editing a workout or
  // toggling the countdown between visits can't resume at a wrong step.
  timelineSignature: string;
  runtime: TimerRuntimeState;
  savedAt: number;
}

const SESSION_KEY = "workout-timer:active-session";
const STATUSES = new Set(["idle", "running", "paused", "completed"]);
const PAUSE_REASONS = new Set(["user", "rest-boundary", null]);

function isNumberOrNull(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function isValidRuntime(value: unknown): value is TimerRuntimeState {
  if (!value || typeof value !== "object") return false;
  const runtime = value as Record<string, unknown>;
  return (
    typeof runtime.status === "string" &&
    STATUSES.has(runtime.status) &&
    typeof runtime.stepIndex === "number" &&
    Number.isInteger(runtime.stepIndex) &&
    runtime.stepIndex >= 0 &&
    isNumberOrNull(runtime.phaseEndsAt) &&
    isNumberOrNull(runtime.remainingMsAtPause) &&
    PAUSE_REASONS.has(runtime.pauseReason as string | null)
  );
}

export function saveActiveSession(session: PersistedSession): void {
  // Persistence is best-effort only.
  safeSetItem(SESSION_KEY, JSON.stringify(session));
}

export function loadActiveSession(): PersistedSession | null {
  const raw = safeGetItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedSession> | null;
    if (
      !parsed ||
      typeof parsed.sessionKey !== "string" ||
      typeof parsed.timelineSignature !== "string" ||
      !isValidRuntime(parsed.runtime)
    ) {
      return null;
    }
    return parsed as PersistedSession;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  safeRemoveItem(SESSION_KEY);
}
