let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }
    return audioContext;
  } catch {
    return null;
  }
}

// A single sine wave with a fast decay reads as a short "tong" beep. Layering
// a few inharmonic overtones on top of a long-decaying fundamental — each
// ringing out at a different rate — makes it read as a struck bell instead:
// a sustained "toooonnnnng" rather than a looped beep.
const BELL_HARMONICS: { ratio: number; gain: number; decay: number }[] = [
  { ratio: 1, gain: 1, decay: 1 },
  { ratio: 2.01, gain: 0.5, decay: 0.7 },
  { ratio: 2.76, gain: 0.3, decay: 0.45 },
  { ratio: 4.07, gain: 0.15, decay: 0.28 },
];

function playBell(frequency: number, delayMs: number, peakGain: number, sustainSeconds: number): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const startTime = ctx.currentTime + delayMs / 1000;
    const attackSeconds = 0.02;

    BELL_HARMONICS.forEach(({ ratio, gain: gainFactor, decay }) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const decaySeconds = sustainSeconds * decay;

      oscillator.type = "sine";
      oscillator.frequency.value = frequency * ratio;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(peakGain * gainFactor, startTime + attackSeconds);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + attackSeconds + decaySeconds);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + attackSeconds + decaySeconds + 0.05);
    });
  } catch {
    // Sound is optional; a failure here must never break the timer.
  }
}

export function playPhaseEndSound(): void {
  playBell(880, 0, 0.32, 2.5);
}

export function playCompletionSound(): void {
  playBell(660, 0, 0.28, 1.6);
  playBell(880, 200, 0.3, 1.6);
  playBell(1046.5, 400, 0.34, 1.8);
}
