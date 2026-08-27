"use client";

import { Toggle } from "@/components/ui/toggle";
import { useSoundEnabled } from "@/lib/utils/use-sound-enabled";

export function SoundToggle() {
  const [enabled, setEnabled] = useSoundEnabled();

  return (
    <Toggle
      label="Sound"
      description="Play cues for work and rest phases"
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}
