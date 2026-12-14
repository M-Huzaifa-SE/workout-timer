"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TimelineStep, TimerState } from "@/lib/timer/timer-types";
import * as machine from "@/lib/timer/timer-machine";
import { playCompletionSound, playPhaseEndSound } from "@/lib/timer/timer-sound";
import { vibrateCompletion, vibratePhaseChange } from "@/lib/timer/timer-haptics";
import { clearActiveSession, loadActiveSession, saveActiveSession } from "@/lib/utils/session-storage";

const TICK_MS = 200;

// A compact fingerprint of the phase sequence (types and durations), stored
// with a saved session so it is only restored against the same timeline.
function getTimelineSignature(timeline: TimelineStep[]): string {
  return timeline.map((step) => `${step.type[0]}${step.durationSeconds}`).join(",");
}

function isRestorable(runtime: machine.TimerRuntimeState, timeline: TimelineStep[]): boolean {
  if (runtime.status === "running") return runtime.phaseEndsAt !== null && runtime.stepIndex < timeline.length;
  if (runtime.status === "paused") return runtime.remainingMsAtPause !== null && runtime.stepIndex < timeline.length;
  return false;
}

export interface UseWorkoutTimerOptions {
  sessionKey: string;
  timeline: TimelineStep[];
  soundEnabled?: boolean;
  hapticsEnabled?: boolean;
  autoStartRest?: boolean;
  onComplete?: () => void;
}

export interface WorkoutTimerControls {
  state: TimerState;
  currentStep: TimelineStep | null;
  stepIndex: number;
  totalSteps: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  skipBack: () => void;
  restart: () => void;
  end: () => void;
}

export function useWorkoutTimer({
  sessionKey,
  timeline,
  soundEnabled = true,
  hapticsEnabled = true,
  autoStartRest = true,
  onComplete,
}: UseWorkoutTimerOptions): WorkoutTimerControls {
  // A session's phase sequence must stay fixed for its lifetime. `timeline` can
  // change reference shortly after mount (e.g. a settings hook swapping from its
  // safe SSR default to the real stored value once hydration completes), and
  // reacting to that would desync `runtime.stepIndex`/`phaseEndsAt` from the new
  // array's indices. Freezing it here to the first render's value avoids that.
  const [activeTimeline] = useState(() => timeline);
  const [timelineSignature] = useState(() => getTimelineSignature(timeline));

  // The initial state must be identical on the server render and the client's
  // first hydration pass, or React throws a hydration mismatch error. A
  // persisted session lives in localStorage, which only exists on the client,
  // so it can't be read here — this always starts "idle" (a pure constant),
  // and the real starting state (restored or freshly started) is resolved in
  // the effect below, safely after hydration completes.
  const [runtime, setRuntime] = useState<machine.TimerRuntimeState>(machine.createInitialState);
  const [, setTickCount] = useState(0);

  const lastAnnouncedStepRef = useRef(0);
  const hasCompletedRef = useRef(false);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    const persisted = loadActiveSession();
    const canRestore =
      persisted !== null &&
      persisted.sessionKey === sessionKey &&
      persisted.timelineSignature === timelineSignature &&
      isRestorable(persisted.runtime, activeTimeline);
    const initialRuntime = canRestore ? persisted.runtime : machine.start(activeTimeline, Date.now());

    lastAnnouncedStepRef.current = initialRuntime.stepIndex;
    setRuntime(initialRuntime);
  }, [sessionKey, activeTimeline, timelineSignature]);

  useEffect(() => {
    if (runtime.status !== "running") return;

    const interval = setInterval(() => {
      setRuntime((current) => machine.tick(current, activeTimeline, Date.now(), autoStartRest));
      setTickCount((count) => count + 1);
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [runtime.status, activeTimeline, autoStartRest]);

  useEffect(() => {
    if (runtime.status === "idle" || runtime.status === "completed") {
      clearActiveSession();
      return;
    }
    saveActiveSession({ sessionKey, timelineSignature, runtime, savedAt: Date.now() });
  }, [sessionKey, timelineSignature, runtime]);

  useEffect(() => {
    if (runtime.status === "completed") {
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        if (soundEnabled) playCompletionSound();
        if (hapticsEnabled) vibrateCompletion();
        onComplete?.();
      }
      return;
    }

    const shouldAnnounce =
      (runtime.status === "running" || (runtime.status === "paused" && runtime.pauseReason === "rest-boundary")) &&
      runtime.stepIndex !== lastAnnouncedStepRef.current;

    if (shouldAnnounce) {
      if (soundEnabled) playPhaseEndSound();
      if (hapticsEnabled) vibratePhaseChange();
      lastAnnouncedStepRef.current = runtime.stepIndex;
    }
  }, [runtime.status, runtime.stepIndex, runtime.pauseReason, soundEnabled, hapticsEnabled, onComplete]);

  const pause = useCallback(() => setRuntime((current) => machine.pause(current, Date.now())), []);
  const resume = useCallback(() => setRuntime((current) => machine.resume(current, Date.now())), []);
  const skip = useCallback(
    () => setRuntime((current) => machine.skipForward(current, activeTimeline, Date.now())),
    [activeTimeline]
  );
  const skipBack = useCallback(
    () => setRuntime((current) => machine.skipBackward(current, activeTimeline, Date.now())),
    [activeTimeline]
  );
  const restart = useCallback(() => {
    hasCompletedRef.current = false;
    lastAnnouncedStepRef.current = 0;
    setRuntime(machine.start(activeTimeline, Date.now()));
  }, [activeTimeline]);
  const end = useCallback(() => {
    setRuntime(machine.createInitialState());
  }, []);

  // eslint-disable-next-line react-hooks/purity -- a live countdown must read the wall clock on every render; the interval effect above re-renders this every TICK_MS.
  const now = Date.now();
  const remainingMs = machine.getRemainingMs(runtime, activeTimeline, now);
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const currentStep = runtime.stepIndex < activeTimeline.length ? activeTimeline[runtime.stepIndex] : null;

  const elapsedBeforeCurrent = activeTimeline
    .slice(0, runtime.stepIndex)
    .reduce((sum, step) => sum + step.durationSeconds, 0);
  const elapsedInCurrent = currentStep ? currentStep.durationSeconds - remainingSeconds : 0;
  const elapsedSeconds =
    runtime.status === "completed"
      ? activeTimeline.reduce((sum, step) => sum + step.durationSeconds, 0)
      : elapsedBeforeCurrent + Math.max(0, elapsedInCurrent);

  const state: TimerState =
    runtime.status === "idle"
      ? "idle"
      : runtime.status === "completed"
        ? "completed"
        : runtime.status === "paused"
          ? runtime.pauseReason === "rest-boundary"
            ? "awaiting-rest"
            : "paused"
          : (currentStep?.type ?? "completed");

  return {
    state,
    currentStep,
    stepIndex: runtime.stepIndex,
    totalSteps: activeTimeline.length,
    remainingSeconds,
    elapsedSeconds,
    pause,
    resume,
    skip,
    skipBack,
    restart,
    end,
  };
}
