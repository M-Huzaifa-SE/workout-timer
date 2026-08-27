"use client";

import { createBooleanSettingController, usePersistedBoolean } from "@/lib/utils/use-persisted-boolean";
import { getHapticsEnabled, setHapticsEnabled } from "@/lib/utils/settings-storage";

const controller = createBooleanSettingController(getHapticsEnabled, setHapticsEnabled, true);

export function useHapticsEnabled(): [boolean, (next: boolean) => void] {
  return usePersistedBoolean(controller);
}
