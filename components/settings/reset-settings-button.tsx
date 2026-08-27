"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSoundEnabled } from "@/lib/utils/use-sound-enabled";
import { useHapticsEnabled } from "@/lib/utils/use-haptics-enabled";
import { useAutoStartRestEnabled } from "@/lib/utils/use-auto-start-rest-enabled";
import { useCountdownEnabled } from "@/lib/utils/use-countdown-enabled";
import { useVoiceCoachEnabled } from "@/lib/utils/use-voice-coach-enabled";
import { useTheme } from "@/lib/utils/use-theme";

export function ResetSettingsButton() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [, setSoundEnabled] = useSoundEnabled();
  const [, setHapticsEnabled] = useHapticsEnabled();
  const [, setAutoStartRestEnabled] = useAutoStartRestEnabled();
  const [, setCountdownEnabled] = useCountdownEnabled();
  const [, setVoiceCoachEnabled] = useVoiceCoachEnabled();
  const { setTheme } = useTheme();

  function handleReset() {
    setSoundEnabled(true);
    setHapticsEnabled(true);
    setAutoStartRestEnabled(true);
    setCountdownEnabled(true);
    setVoiceCoachEnabled(false);
    setTheme("system");
    setConfirmOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="w-full py-3 text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
      >
        Reset Settings to Defaults
      </button>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset settings?"
        description="Sound, Haptics, Auto-start Rest, Countdown, Voice Coach, and Theme will all return to their defaults. Your workouts and history are not affected."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        onConfirm={handleReset}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
