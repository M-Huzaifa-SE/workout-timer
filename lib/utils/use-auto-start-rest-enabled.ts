"use client";

import { createBooleanSettingController, usePersistedBoolean } from "@/lib/utils/use-persisted-boolean";
import { getAutoStartRestEnabled, setAutoStartRestEnabled } from "@/lib/utils/settings-storage";

const controller = createBooleanSettingController(getAutoStartRestEnabled, setAutoStartRestEnabled, true);

export function useAutoStartRestEnabled(): [boolean, (next: boolean) => void] {
  return usePersistedBoolean(controller);
}
