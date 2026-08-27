"use client";

import { createBooleanSettingController, usePersistedBoolean } from "@/lib/utils/use-persisted-boolean";
import { getSoundEnabled, setSoundEnabled } from "@/lib/utils/settings-storage";

const controller = createBooleanSettingController(getSoundEnabled, setSoundEnabled, true);

export function useSoundEnabled(): [boolean, (next: boolean) => void] {
  return usePersistedBoolean(controller);
}
