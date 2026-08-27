"use client";

import { Toggle } from "@/components/ui/toggle";
import { useVoiceCoachEnabled } from "@/lib/utils/use-voice-coach-enabled";

export function VoiceCoachToggle() {
  const [enabled, setEnabled] = useVoiceCoachEnabled();

  return (
    <Toggle
      label="Voice Coach"
      description="Spoken workout guidance and countdowns"
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}
