import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <div className="mt-2 space-y-2 text-sm text-muted-foreground">{children}</div>
    </Card>
  );
}

export default function PrivacyPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Privacy Policy" backHref="/settings" />
      <div className="flex flex-col gap-3 px-5 pb-4 sm:px-6">
        <Section title="Overview">
          <p>
            Workout Timer is a local-first app. It is designed to work entirely on your own device, and this
            policy describes exactly what the app currently does — nothing more.
          </p>
        </Section>

        <Section title="What is stored, and where">
          <p>The app saves the following directly in your browser&apos;s local storage, on this device only:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Custom workouts you create or edit (names, exercises, work/rest intervals, sets)</li>
            <li>Your timer settings (Sound, Haptic Feedback, Auto-start Rest, Countdown, Voice Coach)</li>
            <li>Your theme preference (Dark, Light, or System)</li>
            <li>Your workout history (completed sessions, durations, sets, and dates)</li>
            <li>The state of an in-progress session, so it can resume correctly if you refresh the page</li>
          </ul>
          <p>None of this ever leaves your device — it is not uploaded, synced, or backed up anywhere.</p>
        </Section>

        <Section title="External servers">
          <p>
            Workout Timer has no backend server and makes no network requests to send or retrieve your data.
            Everything the app needs to function is already stored locally in your browser. The only network
            requests the app makes are the anonymous usage and performance measurements described below.
          </p>
        </Section>

        <Section title="Analytics and advertising">
          <p>
            The app uses Vercel Web Analytics and Vercel Speed Insights, provided by Vercel (the service that
            hosts the app), to count page visits and measure how quickly pages load.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>They do not use cookies and do not identify you personally</li>
            <li>They record which pages are visited, the referring site, and general device, browser, and country information</li>
            <li>They never receive your workouts, settings, or history, which stay on your device</li>
            <li>The results are only visible to the app&apos;s developer</li>
          </ul>
          <p>The app does not show advertising of any kind.</p>
        </Section>

        <Section title="Personal information">
          <p>
            No personal information is collected, requested, or required to use the app. There is no account,
            sign-in, name, email address, or any other identifying information involved.
          </p>
        </Section>

        <Section title="Your control over your data">
          <p>You can manage your data directly from within the app at any time:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Delete individual workouts from the Workouts list</li>
            <li>Clear your workout history from Settings</li>
            <li>Reset your settings to their defaults from Settings</li>
          </ul>
          <p>
            Because everything is stored only in your browser, clearing this site&apos;s data (or your browser
            data generally) will permanently remove all of it as well.
          </p>
        </Section>

        <Section title="Changes to this policy">
          <p>
            This page describes how the app behaves today. If that ever changes — for example, if a future
            version adds an optional server feature — this page will be updated to accurately reflect it first.
          </p>
        </Section>
      </div>
    </div>
  );
}
