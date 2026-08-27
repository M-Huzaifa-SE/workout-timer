import type { TimerRuntimeState } from "@/lib/timer/timer-machine";

export interface PersistedSession {
  sessionKey: string;
  runtime: TimerRuntimeState;
  savedAt: number;
}

const SESSION_KEY = "workout-timer:active-session";

export function saveActiveSession(session: PersistedSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Persistence is best-effort only.
  }
}

export function loadActiveSession(): PersistedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as PersistedSession) : null;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}
