"use client";

import { useMemo } from "react";
import { SessionView } from "@/components/session/session-view";
import { useCountdownEnabled } from "@/lib/utils/use-countdown-enabled";
import { createQuickTimerTimeline } from "@/lib/timer/timer-utils";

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
  const timeline = useMemo(
    () => createQuickTimerTimeline({ workSeconds, restSeconds, rounds, readySeconds: countdownEnabled ? 3 : 0 }),
    [workSeconds, restSeconds, rounds, countdownEnabled]
  );

  return <SessionView sessionKey={sessionKey} timeline={timeline} sessionTitle={name} exitHref="/" />;
}
