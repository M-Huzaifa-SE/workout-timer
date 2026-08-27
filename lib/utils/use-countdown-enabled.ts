"use client";

import { createBooleanSettingController, usePersistedBoolean } from "@/lib/utils/use-persisted-boolean";
import { getCountdownEnabled, setCountdownEnabled } from "@/lib/utils/settings-storage";

const controller = createBooleanSettingController(getCountdownEnabled, setCountdownEnabled, true);

export function useCountdownEnabled(): [boolean, (next: boolean) => void] {
  return usePersistedBoolean(controller);
}
