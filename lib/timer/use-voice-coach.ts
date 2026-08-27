"use client";

import { useEffect, useRef } from "react";
import type { TimelineStep, TimerState } from "@/lib/timer/timer-types";
import { cancelSpeech, speak, speakSequence } from "@/lib/timer/timer-voice";

// This hook is the ONLY place in the app that speaks. It recognizes exactly
// eight events, each mapped to exactly one fixed phrase, each firing exactly
// once. Nothing else — no exercise names, set numbers, or work/rest
// countdown numbers — is spoken. See the Phase 9 voice-coach fix: an
// earlier version also announced a 30/10/5/4/3/2/1-style milestone
// countdown during work/rest, plus exercise/set detail on every work step;
// both were removed entirely as unwanted noise.
//
//   1. READY phase starts        → "Your workout will start now."
//   2. READY countdown reaches 3 → "Three"
//   3. READY countdown reaches 2 → "Two"
//   4. READY countdown reaches 1 → "One"
//   5. READY → WORK               → "Start!"
//   6. WORK → REST                 → "Your work is complete. Now it's time to rest."
//   7. REST → next WORK            → "Rest is complete. Now it's time for the next phase of work."
//   8. Final completion            → "Congratulations! Your workout is complete."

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
  // Tracks which of the READY countdown's own beats (3/2/1) have already
  // been spoken for the current ready phase. Reset whenever a new step is
  // entered (see below) — never shared with work/rest, which have no
  // countdown announcements at all.
  const readyCountdownRef = useRef<Set<number>>(new Set());
  const hasAnnouncedCompletionRef = useRef(false);

  // Events 1, 5, 6, 7: phase-transition announcements. Fires once per
  // genuinely new step — never for a re-render or timer tick.
  useEffect(() => {
    if (!enabled) return;
    if (state === "idle") return;

    if (!hasSeededRef.current) {
      hasSeededRef.current = true;
      lastAnnouncedStepRef.current = stepIndex;
      readyCountdownRef.current = new Set();
      // A restored mid-workout session (stepIndex > 0) shouldn't replay an
      // announcement for a step the user was already on. A genuinely fresh
      // start always begins at stepIndex 0, so it's safe — and desired —
      // for that first step to be announced normally below.
      if (stepIndex > 0) return;
    } else {
      if (stepIndex === lastAnnouncedStepRef.current) return;
      lastAnnouncedStepRef.current = stepIndex;
      readyCountdownRef.current = new Set();
    }

    if (!currentStep) return;

    if (currentStep.type === "ready") {
      // Event 2 ("Three") is spoken here, together with event 1, as a
      // single guaranteed-order sequence: both would otherwise fire in
      // this exact same tick (remainingSeconds starts at 3 immediately),
      // racing unpredictably against each other.
      readyCountdownRef.current.add(3);
      speakSequence(["Your workout will start now.", "Three"]);
      return;
    }

    const previousType = stepIndex > 0 ? timeline[stepIndex - 1]?.type : null;

    if (currentStep.type === "work") {
      if (previousType === "rest") {
        speak("Rest is complete. Now it's time for the next phase of work.", { interrupt: true });
      } else {
        // previousType is "ready" (the countdown's capstone), or null —
        // the very first step with Countdown disabled and no ready phase
        // at all. Either way, a single "Start!" is the correct cue.
        speak("Start!", { interrupt: true });
      }
    } else if (currentStep.type === "rest") {
      speak("Your work is complete. Now it's time to rest.", { interrupt: true });
    }
  }, [enabled, state, stepIndex, currentStep, timeline]);

  // Events 3 and 4: "Two" and "One". Deliberately scoped to
  // currentStep.type === "ready" only — this can never fire from a work or
  // rest phase's remainingSeconds, by construction.
  useEffect(() => {
    if (!enabled) return;
    if (state !== "ready") return;
    if (!currentStep || currentStep.type !== "ready") return;

    if (remainingSeconds <= 2 && !readyCountdownRef.current.has(2)) {
      readyCountdownRef.current.add(2);
      speak("Two", { interrupt: false });
    }
    if (remainingSeconds <= 1 && !readyCountdownRef.current.has(1)) {
      readyCountdownRef.current.add(1);
      speak("One", { interrupt: false });
    }
  }, [enabled, state, currentStep, remainingSeconds]);

  // Event 8: final completion. Interrupts any trailing speech, fires once
  // per completion, and resets as soon as the timer leaves "completed"
  // (e.g. after Restart) so a later second completion announces again.
  useEffect(() => {
    if (!enabled) return;
    if (state === "completed") {
      if (!hasAnnouncedCompletionRef.current) {
        hasAnnouncedCompletionRef.current = true;
        speak("Congratulations! Your workout is complete.", { interrupt: true });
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
