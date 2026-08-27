import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { SoundToggle } from "@/components/settings/sound-toggle";
import { HapticsToggle } from "@/components/settings/haptics-toggle";
import { AutoStartRestToggle } from "@/components/settings/auto-start-rest-toggle";
import { CountdownToggle } from "@/components/settings/countdown-toggle";
import { VoiceCoachToggle } from "@/components/settings/voice-coach-toggle";
import { ThemeSelector } from "@/components/settings/theme-selector";
import { InstallAppButton } from "@/components/settings/install-app-button";
import { ResetSettingsButton } from "@/components/settings/reset-settings-button";
import { ClearHistoryButton } from "@/components/settings/clear-history-button";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Tune how your sessions look and feel." />
      <div className="flex flex-col gap-3 px-5 sm:px-6">
        <InstallAppButton />

        <Card className="divide-y divide-border p-5">
          <SoundToggle />
          <HapticsToggle />
          <AutoStartRestToggle />
          <CountdownToggle />
          <VoiceCoachToggle />
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-foreground">Theme</p>
          <p className="mt-1 text-xs text-muted-foreground">Choose your preferred appearance</p>
          <ThemeSelector />
        </Card>

        <Card className="divide-y divide-border p-5">
          <ResetSettingsButton />
          <ClearHistoryButton />
          <Link
            href="/privacy"
            className="block w-full py-3 text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
          >
            Privacy Policy
          </Link>
        </Card>
      </div>
    </div>
  );
}
