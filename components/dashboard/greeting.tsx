"use client";

import { useSyncExternalStore } from "react";

function getGreeting(hour: number): string {
  if (hour < 5) return "Still up?";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// Re-check once a minute so a page left open rolls over to the next greeting.
function subscribe(onChange: () => void): () => void {
  const interval = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(interval);
}

// The home page is prerendered at build time, so the greeting has to come
// from the visitor's own clock in the browser, not the server's.
export function Greeting() {
  const greeting = useSyncExternalStore(
    subscribe,
    () => getGreeting(new Date().getHours()),
    () => "Welcome back"
  );

  return <p className="mt-3 text-sm text-muted-foreground">{greeting}</p>;
}
