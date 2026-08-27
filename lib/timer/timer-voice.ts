function getSynth(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  if (!("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

export function isVoiceSupported(): boolean {
  return getSynth() !== null;
}

export function speak(text: string): void {
  try {
    const synth = getSynth();
    if (!synth) return;
    // Cancel first so a new announcement always interrupts whatever is still
    // being spoken, rather than queuing — otherwise announcements can pile up
    // and fall behind the timer's actual state (e.g. after a skip).
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    synth.speak(utterance);
  } catch {
    // Voice guidance is optional; a failure here must never break the timer.
  }
}

export function cancelSpeech(): void {
  try {
    getSynth()?.cancel();
  } catch {
    // Cancellation is best-effort only.
  }
}
