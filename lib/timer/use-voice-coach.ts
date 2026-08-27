"use client";

import { useEffect, useRef } from "react";
import type { TimelineStep, TimerState } from "@/lib/timer/timer-types";
import { cancelSpeech, speak } from "@/lib/timer/timer-voice";

// Ready phases are always exactly 3 seconds in this app (see DEFAULT_READY_SECONDS
// in timer-utils.ts) — this map is written for that specific countdown.
const READY_PHRASES: Record<number, string> = {
  3: "Your workout starts in 3",
  2: "2",
  1: "1",
};

const WORK_PHRASES: Record<number, string> = {
  30: "30 seconds remaining",
  10: "10 seconds",
  5: "5",
  4: "4",
  3: "3",
  2: "2",
  1: "1",
};

const REST_PHRASES: Record<number, string> = {
  10: "10 seconds",
  5: "5",
  4: "4",
  3: "3",
  2: "2",
  1: "1",
};

function isFirstWorkStep(timeline: TimelineStep[], stepIndex: number): boolean {
  for (let i = 0; i < stepIndex; i++) {
    if (timeline[i]?.type === "work") return false;
  }
  return true;
}

function findPreviousWorkStep(timeline: TimelineStep[], stepIndex: number): TimelineStep | null {
  for (let i = stepIndex - 1; i >= 0; i--) {
    if (timeline[i].type === "work") return timeline[i];
  }
  return null;
}

function buildWorkAnnouncement(timeline: TimelineStep[], stepIndex: number, step: TimelineStep): string {
  if (isFirstWorkStep(timeline, stepIndex)) {
    const precededByReady = stepIndex > 0 && timeline[stepIndex - 1]?.type === "ready";
    // "Go!" is the last beat of the "3, 2, 1, Go" countdown, so it replaces
    // the generic opening line rather than stacking another announcement
    // right on top of it.
    return precededByReady ? "Go!" : "Start your workout.";
  }

  const previousWorkStep = findPreviousWorkStep(timeline, stepIndex);
  const exerciseChanged = !previousWorkStep || previousWorkStep.exerciseIndex !== step.exerciseIndex;

  if (exerciseChanged) {
    return step.exerciseName ? `Next exercise. ${step.exerciseName}.` : "Next exercise.";
  }

  return step.exerciseName
    ? `Set ${step.setNumber} of ${step.totalSets}. ${step.exerciseName}.`
    : `Set ${step.setNumber} of ${step.totalSets}.`;
}

export interface UseVoiceCoachOptions {
  enabled: boolean;
  timeline: TimelineStep[];
  state: TimerState;
  stepIndex: number;
  currentStep: TimelineStep | null;
  remainingSeconds: number;
}

export function useVoiceCoach({
  enabled,
  timeline,
  state,
  stepIndex,
  currentStep,
  remainingSeconds,
}: UseVoiceCoachOptions): void {
  const hasSeededRef = useRef(false);
  const lastAnnouncedStepRef = useRef(0);
  const announcedMilestonesRef = useRef<Set<number>>(new Set());
  const hasAnnouncedCompletionRef = useRef(false);

  // Phase-transition announcements: fires once per genuinely new step. The
  // first render after the timer resolves its real starting state (a fresh
  // start OR a restored session) only records where we are instead of
  // narrating it, so a restored mid-workout session never replays
  // "Start your workout" for a step the user was already on.
  useEffect(() => {
    if (!enabled) return;
    if (state === "idle") return;

    if (!hasSeededRef.current) {
      hasSeededRef.current = true;
      lastAnnouncedStepRef.current = stepIndex;
      announcedMilestonesRef.current = new Set();
      return;
    }

    if (stepIndex === lastAnnouncedStepRef.current) return;

    lastAnnouncedStepRef.current = stepIndex;
    announcedMilestonesRef.current = new Set();

    if (!currentStep) return;

    if (currentStep.type === "work") {
      speak(buildWorkAnnouncement(timeline, stepIndex, currentStep));
    } else if (currentStep.type === "rest") {
      speak("Workout complete. Time to rest.");
    }
  }, [enabled, state, stepIndex, currentStep, timeline]);

  // Milestone countdowns within the current step (30/10/5/4/3/2/1, etc.).
  // Gated to the actively-running states only, so a frozen "awaiting-rest"
  // pause (full duration shown, not counting down) never fires a milestone
  // before the user has even started that phase.
  useEffect(() => {
    if (!enabled) return;
    if (!currentStep) return;
    if (state !== "ready" && state !== "work" && state !== "rest") return;

    const isReady = currentStep.type === "ready";
    const phrases = isReady ? READY_PHRASES : currentStep.type === "work" ? WORK_PHRASES : REST_PHRASES;
    const thresholds = Object.keys(phrases)
      .map(Number)
      .sort((a, b) => b - a);

    // If a lagging tick jumps past multiple thresholds at once, mark them all
    // as announced (they're stale now) but only speak the lowest/most-current
    // one, so we never fire several rapid, overlapping announcements.
    let toSpeak: number | null = null;
    for (const threshold of thresholds) {
      const relevant = isReady ? threshold <= currentStep.durationSeconds : threshold < currentStep.durationSeconds;
      if (!relevant) continue;
      if (remainingSeconds > threshold) continue;
      if (announcedMilestonesRef.current.has(threshold)) continue;

      announcedMilestonesRef.current.add(threshold);
      toSpeak = threshold;
    }

    if (toSpeak !== null) {
      speak(phrases[toSpeak]);
    }
  }, [enabled, state, currentStep, remainingSeconds]);

  // Final completion announcement — fires once per completion, and resets as
  // soon as the timer leaves "completed" (e.g. after Restart) so a later
  // second completion announces again correctly.
  useEffect(() => {
    if (!enabled) return;
    if (state === "completed") {
      if (!hasAnnouncedCompletionRef.current) {
        hasAnnouncedCompletionRef.current = true;
        speak("Congratulations. Workout complete.");
      }
    } else {
      hasAnnouncedCompletionRef.current = false;
    }
  }, [enabled, state]);

  // Stop talking immediately if voice coach is turned off or the workout is
  // ended (state returns to "idle"), and always on unmount — e.g. navigating
  // away after End Workout or Done.
  useEffect(() => {
    if (!enabled || state === "idle") {
      cancelSpeech();
    }
  }, [enabled, state]);

  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);
}
