// The Vibration API has no desktop-browser support (Chrome, Edge, Firefox,
// Safari all omit it on desktop) — only some mobile browsers implement it.
// That's a platform limitation, not a bug: feature-detect and no-op instead
// of throwing when it's missing.
export function isVibrationSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

function vibrate(pattern: number | number[]): void {
  try {
    if (!isVibrationSupported()) return;
    navigator.vibrate(pattern);
  } catch {
    // Haptics are optional; a failure here must never break the timer.
  }
}

export function vibratePhaseChange(): void {
  // A short double-pulse reads as a deliberate cue rather than a single
  // brief blip that can be mistaken for incidental touch feedback and go
  // unnoticed. Covers countdown-complete/workout-start, work→rest, and
  // rest→work — every transition uses this same call site (see
  // use-workout-timer.ts), all gated by the Haptics setting.
  vibrate([60, 40, 60]);
}

export function vibrateCompletion(): void {
  vibrate([100, 60, 100, 60, 200]);
}
