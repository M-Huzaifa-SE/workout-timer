"use client";

import { useMemo } from "react";
import { SessionView } from "@/components/session/session-view";
import { useCountdownEnabled } from "@/lib/utils/use-countdown-enabled";
import { createQuickTimerTimeline } from "@/lib/timer/timer-utils";
import { LoadingState } from "@/components/shared/loading-state";
import { useHydrated } from "@/lib/utils/use-hydrated";

interface QuickTimerSessionLoaderProps {
  sessionKey: string;
  name: string;
  workSeconds: number;
  restSeconds: number;
  rounds: number;
}

export function QuickTimerSessionLoader({
  sessionKey,
  name,
  workSeconds,
  restSeconds,
  rounds,
}: QuickTimerSessionLoaderProps) {
  const [countdownEnabled] = useCountdownEnabled();
  const hydrated = useHydrated();
  const timeline = useMemo(
    () => createQuickTimerTimeline({ workSeconds, restSeconds, rounds, readySeconds: countdownEnabled ? 3 : 0 }),
    [workSeconds, restSeconds, rounds, countdownEnabled]
  );

  // The session freezes its timeline on mount, so it waits until the saved
  // countdown setting has been read.
  if (!hydrated) {
    return <LoadingState label="Loading timer" />;
  }

  return <SessionView sessionKey={sessionKey} timeline={timeline} sessionTitle={name} exitHref="/" />;
}
