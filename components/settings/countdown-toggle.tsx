"use client";

import { Toggle } from "@/components/ui/toggle";
import { useCountdownEnabled } from "@/lib/utils/use-countdown-enabled";

export function CountdownToggle() {
  const [enabled, setEnabled] = useCountdownEnabled();

  return (
    <Toggle
      label="Countdown"
      description="3-second countdown before each phase"
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}
