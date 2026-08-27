"use client";

import { createBooleanSettingController, usePersistedBoolean } from "@/lib/utils/use-persisted-boolean";
import { getVoiceCoachEnabled, setVoiceCoachEnabled } from "@/lib/utils/settings-storage";

const controller = createBooleanSettingController(getVoiceCoachEnabled, setVoiceCoachEnabled, false);

export function useVoiceCoachEnabled(): [boolean, (next: boolean) => void] {
  return usePersistedBoolean(controller);
}
