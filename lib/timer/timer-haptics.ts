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
  vibrate(80);
}

export function vibrateCompletion(): void {
  vibrate([100, 60, 100, 60, 200]);
}
