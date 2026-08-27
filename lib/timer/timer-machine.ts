import type { TimelineStep } from "@/lib/timer/timer-types";

export type TimerStatus = "idle" | "running" | "paused" | "completed";
export type PauseReason = "user" | "rest-boundary" | null;

export interface TimerRuntimeState {
  status: TimerStatus;
  stepIndex: number;
  phaseEndsAt: number | null;
  remainingMsAtPause: number | null;
  pauseReason: PauseReason;
}

export function createInitialState(): TimerRuntimeState {
  return { status: "idle", stepIndex: 0, phaseEndsAt: null, remainingMsAtPause: null, pauseReason: null };
}

export function start(timeline: TimelineStep[], now: number): TimerRuntimeState {
  if (timeline.length === 0) {
    return { status: "completed", stepIndex: 0, phaseEndsAt: null, remainingMsAtPause: null, pauseReason: null };
  }
  return {
    status: "running",
    stepIndex: 0,
    phaseEndsAt: now + timeline[0].durationSeconds * 1000,
    remainingMsAtPause: null,
    pauseReason: null,
  };
}

export function pause(state: TimerRuntimeState, now: number): TimerRuntimeState {
  if (state.status !== "running" || state.phaseEndsAt === null) return state;
  return {
    ...state,
    status: "paused",
    remainingMsAtPause: Math.max(0, state.phaseEndsAt - now),
    phaseEndsAt: null,
    pauseReason: "user",
  };
}

export function resume(state: TimerRuntimeState, now: number): TimerRuntimeState {
  if (state.status !== "paused" || state.remainingMsAtPause === null) return state;
  return {
    ...state,
    status: "running",
    phaseEndsAt: now + state.remainingMsAtPause,
    remainingMsAtPause: null,
    pauseReason: null,
  };
}

function goToStep(timeline: TimelineStep[], stepIndex: number, now: number): TimerRuntimeState {
  const clampedIndex = Math.max(0, stepIndex);
  if (clampedIndex >= timeline.length) {
    return { status: "completed", stepIndex: timeline.length, phaseEndsAt: null, remainingMsAtPause: null, pauseReason: null };
  }
  return {
    status: "running",
    stepIndex: clampedIndex,
    phaseEndsAt: now + timeline[clampedIndex].durationSeconds * 1000,
    remainingMsAtPause: null,
    pauseReason: null,
  };
}

export function skipForward(state: TimerRuntimeState, timeline: TimelineStep[], now: number): TimerRuntimeState {
  if (state.status === "idle" || state.status === "completed") return state;
  return goToStep(timeline, state.stepIndex + 1, now);
}

export function skipBackward(state: TimerRuntimeState, timeline: TimelineStep[], now: number): TimerRuntimeState {
  if (state.status === "idle" || state.status === "completed") return state;
  return goToStep(timeline, state.stepIndex - 1, now);
}

export function tick(
  state: TimerRuntimeState,
  timeline: TimelineStep[],
  now: number,
  autoStartRest: boolean
): TimerRuntimeState {
  if (state.status !== "running" || state.phaseEndsAt === null) return state;

  let stepIndex = state.stepIndex;
  let phaseEndsAt = state.phaseEndsAt;

  while (now >= phaseEndsAt) {
    const nextIndex = stepIndex + 1;
    if (nextIndex >= timeline.length) {
      return { status: "completed", stepIndex: timeline.length, phaseEndsAt: null, remainingMsAtPause: null, pauseReason: null };
    }

    const currentType = timeline[stepIndex].type;
    const nextType = timeline[nextIndex].type;

    if (!autoStartRest && currentType === "work" && nextType === "rest") {
      // Land exactly at the start of the rest phase but don't start counting it
      // down — the user must explicitly resume to begin the rest countdown.
      return {
        status: "paused",
        stepIndex: nextIndex,
        phaseEndsAt: null,
        remainingMsAtPause: timeline[nextIndex].durationSeconds * 1000,
        pauseReason: "rest-boundary",
      };
    }

    phaseEndsAt += timeline[nextIndex].durationSeconds * 1000;
    stepIndex = nextIndex;
  }

  if (stepIndex === state.stepIndex) {
    return state;
  }

  return { ...state, stepIndex, phaseEndsAt, pauseReason: null };
}

export function getRemainingMs(state: TimerRuntimeState, timeline: TimelineStep[], now: number): number {
  if (state.status === "paused" && state.remainingMsAtPause !== null) {
    return state.remainingMsAtPause;
  }
  if (state.status === "running" && state.phaseEndsAt !== null) {
    return Math.max(0, state.phaseEndsAt - now);
  }
  if (state.status === "idle" && timeline.length > 0) {
    return timeline[0].durationSeconds * 1000;
  }
  return 0;
}
