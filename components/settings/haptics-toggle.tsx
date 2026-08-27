"use client";

import { useSyncExternalStore } from "react";
import { Toggle } from "@/components/ui/toggle";
import { useHapticsEnabled } from "@/lib/utils/use-haptics-enabled";
import { isVibrationSupported } from "@/lib/timer/timer-haptics";

const noSubscription = () => () => {};

export function HapticsToggle() {
  const [enabled, setEnabled] = useHapticsEnabled();
  // Support never changes over a session, so there's nothing to subscribe to
  // — this only needs to resolve the client's real value once. Assuming
  // "supported" for the server snapshot keeps the first client render in
  // sync with the server-rendered markup, so the hint only appears after
  // hydration, on devices that truly lack the API.
  const supported = useSyncExternalStore(noSubscription, isVibrationSupported, () => true);

  return (
    <Toggle
      label="Haptic Feedback"
      description={supported ? "Vibrate on phase changes" : "Vibrate on phase changes · Not supported on this device"}
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}
