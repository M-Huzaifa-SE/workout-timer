"use client";

import { Toggle } from "@/components/ui/toggle";
import { useAutoStartRestEnabled } from "@/lib/utils/use-auto-start-rest-enabled";

export function AutoStartRestToggle() {
  const [enabled, setEnabled] = useAutoStartRestEnabled();

  return (
    <Toggle
      label="Auto-start Rest"
      description="Begin resting automatically after work"
      checked={enabled}
      onCheckedChange={setEnabled}
    />
  );
}
