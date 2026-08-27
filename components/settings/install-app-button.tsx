"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconDownload } from "@/components/ui/icons";
import { useInstallPrompt } from "@/lib/utils/use-install-prompt";

export function InstallAppButton() {
  const { isInstallable, promptInstall } = useInstallPrompt();

  // Hidden whenever there's nothing useful to do here: the browser never
  // offered an install prompt (unsupported browser, or Chromium already
  // knows it's installed), or the app is already running standalone — a
  // home-screen PWA, an Android TWA/Play Store wrapper, or iOS standalone.
  // No placeholder or "already installed" card in any of those cases.
  if (!isInstallable) return null;

  return (
    <Card className="flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <IconDownload className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">Install App</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Add Workout Timer to your home screen</p>
      </div>
      <Button type="button" size="md" onClick={promptInstall} className="shrink-0">
        Install
      </Button>
    </Card>
  );
}
