"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { IconPause, IconPlay, IconSkipBack, IconSkipForward, IconX } from "@/components/ui/icons";
import { CompletionScreen } from "@/components/session/completion-screen";
import { ProgressRing } from "@/components/session/progress-ring";
import { useWorkoutTimer } from "@/lib/timer/use-workout-timer";
import { useVoiceCoach } from "@/lib/timer/use-voice-coach";
import { useWakeLock } from "@/lib/timer/use-wake-lock";
import { formatClock, getPhaseLabel, summarizeTimeline } from "@/lib/timer/timer-utils";
import type { TimelineStep } from "@/lib/timer/timer-types";
import { useSoundEnabled } from "@/lib/utils/use-sound-enabled";
import { useHapticsEnabled } from "@/lib/utils/use-haptics-enabled";
import { useAutoStartRestEnabled } from "@/lib/utils/use-auto-start-rest-enabled";
import { useVoiceCoachEnabled } from "@/lib/utils/use-voice-coach-enabled";
import { addHistoryRecord } from "@/lib/utils/history-storage";

interface SessionViewProps {
  sessionKey: string;
  timeline: TimelineStep[];
  sessionTitle: string;
  exitHref: string;
}

export function SessionView({ sessionKey, timeline, sessionTitle, exitHref }: SessionViewProps) {
  const router = useRouter();
  const [soundEnabled] = useSoundEnabled();
  const [hapticsEnabled] = useHapticsEnabled();
  const [autoStartRestEnabled] = useAutoStartRestEnabled();
  const [voiceCoachEnabled] = useVoiceCoachEnabled();
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const wasRunningBeforeConfirmRef = useRef(false);

  // Frozen the same way useWorkoutTimer freezes its own copy, so stats shown
  // here (duration, sets/exercises completed) always describe the exact
  // timeline the running timer is using — see the comment in that hook.
  const [activeTimeline] = useState(() => timeline);

  const totalWorkoutSeconds = useMemo(
    () => activeTimeline.reduce((sum, step) => sum + step.durationSeconds, 0),
    [activeTimeline]
  );

  const handleComplete = useCallback(() => {
    const summary = summarizeTimeline(activeTimeline);
    addHistoryRecord({
      id: `${sessionKey}-${Date.now()}`,
      workoutName: sessionTitle,
      completedAt: new Date().toISOString(),
      durationSeconds: totalWorkoutSeconds,
      exercisesCompleted: summary.exercisesCompleted,
      setsCompleted: summary.setsCompleted,
    });
  }, [activeTimeline, sessionKey, sessionTitle, totalWorkoutSeconds]);

  const timer = useWorkoutTimer({
    sessionKey,
    timeline,
    soundEnabled,
    hapticsEnabled,
    autoStartRest: autoStartRestEnabled,
    onComplete: handleComplete,
  });

  useVoiceCoach({
    enabled: voiceCoachEnabled,
    timeline: activeTimeline,
    state: timer.state,
    stepIndex: timer.stepIndex,
    currentStep: timer.currentStep,
    remainingSeconds: timer.remainingSeconds,
  });

  // Keep the screen awake only while a phase is actively counting down —
  // not while paused, awaiting-rest, idle, or completed.
  const isSessionActive = timer.state === "ready" || timer.state === "work" || timer.state === "rest";
  useWakeLock(isSessionActive);

  function openEndConfirm() {
    wasRunningBeforeConfirmRef.current =
      timer.state === "ready" || timer.state === "work" || timer.state === "rest";
    if (wasRunningBeforeConfirmRef.current) {
      timer.pause();
    }
    setShowEndConfirm(true);
  }

  function cancelEndConfirm() {
    setShowEndConfirm(false);
    if (wasRunningBeforeConfirmRef.current) {
      timer.resume();
    }
  }

  function confirmEndWorkout() {
    setShowEndConfirm(false);
    timer.end();
    router.push(exitHref);
  }

  if (timer.state === "completed") {
    const summary = summarizeTimeline(activeTimeline);
    return (
      <CompletionScreen
        title={sessionTitle}
        durationSeconds={totalWorkoutSeconds}
        exercisesCompleted={summary.exercisesCompleted}
        setsCompleted={summary.setsCompleted}
        onRestart={timer.restart}
        doneHref={exitHref}
      />
    );
  }

  if (timer.state === "idle") {
    return null;
  }

  const step = timer.currentStep;
  const phaseProgress = step ? 1 - timer.remainingSeconds / step.durationSeconds : 0;

  let mainLabel = sessionTitle;
  let subLabel = "";
  if (step) {
    if (step.type === "ready") {
      mainLabel = "Get Ready";
      subLabel = sessionTitle;
    } else if (step.exerciseName) {
      mainLabel = step.exerciseName;
      subLabel = `Exercise ${(step.exerciseIndex ?? 0) + 1} of ${step.totalExercises} · Set ${step.setNumber} of ${step.totalSets}`;
    } else {
      subLabel = `Round ${step.setNumber} of ${step.totalSets}`;
    }
  }

  const canSkipBack = timer.stepIndex > 0;
  const overallProgress = totalWorkoutSeconds > 0 ? (timer.elapsedSeconds / totalWorkoutSeconds) * 100 : 0;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between px-5 pt-[var(--page-top-spacing)] sm:px-6">
        <button
          type="button"
          onClick={openEndConfirm}
          aria-label="End workout"
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconX className="h-5 w-5" />
        </button>
        <p aria-live="polite" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {getPhaseLabel(timer.state)}
        </p>
        <div className="h-10 w-10" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
        <ProgressRing progress={phaseProgress}>
          <span className="text-5xl font-semibold tabular-nums text-foreground">
            {step?.type === "ready" ? timer.remainingSeconds : formatClock(timer.remainingSeconds)}
          </span>
        </ProgressRing>
        <div>
          <p className="text-lg font-semibold text-foreground">{mainLabel}</p>
          {subLabel ? <p className="mt-1 text-sm text-muted-foreground">{subLabel}</p> : null}
        </div>
      </div>

      <div className="px-5 pb-6 sm:px-6">
        <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-surface-hover">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-200 ease-linear"
            style={{ width: `${Math.min(100, Math.max(0, overallProgress))}%` }}
          />
        </div>
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={timer.skipBack}
            disabled={!canSkipBack}
            aria-label="Previous phase"
            className="flex h-12 w-12 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <IconSkipBack className="h-5 w-5" />
          </button>

          {timer.state === "paused" || timer.state === "awaiting-rest" ? (
            <button
              type="button"
              onClick={timer.resume}
              aria-label={timer.state === "awaiting-rest" ? "Start Rest" : "Resume"}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-150 hover:bg-primary/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <IconPlay className="h-6 w-6" />
            </button>
          ) : (
            <button
              type="button"
              onClick={timer.pause}
              aria-label="Pause"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-150 hover:bg-primary/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <IconPause className="h-6 w-6" />
            </button>
          )}

          <button
            type="button"
            onClick={timer.skip}
            aria-label="Skip phase"
            className="flex h-12 w-12 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <IconSkipForward className="h-5 w-5" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={showEndConfirm}
        title="End workout?"
        description="Your current progress will be lost."
        confirmLabel="End Workout"
        cancelLabel="Continue Workout"
        onConfirm={confirmEndWorkout}
        onCancel={cancelEndConfirm}
      />
    </div>
  );
}
