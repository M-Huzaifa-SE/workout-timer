import { Capacitor } from "@capacitor/core";

// The text-to-speech plugin touches `window` as soon as it is imported, which
// crashes the server render of every session page (a 500 on a direct visit or
// refresh). It is only needed inside the Android app, so it is loaded lazily,
// in the browser, the first time the native app speaks. Calls share one
// import promise, so queued lines still play in order.
type TextToSpeechModule = typeof import("@capacitor-community/text-to-speech");
let textToSpeechModule: Promise<TextToSpeechModule> | null = null;

function loadTextToSpeech(): Promise<TextToSpeechModule> {
  textToSpeechModule ??= import("@capacitor-community/text-to-speech");
  return textToSpeechModule;
}

// Slower, clearer rate than the browser default (1) — within the
// 0.8–0.9 range that reads as natural rather than rushed or robotic.
const SPEECH_RATE = 0.85;
const SPEECH_PITCH = 1;

// Android's WebView (unlike a real browser) never implemented the Web
// Speech Synthesis API — window.speechSynthesis is absent/non-functional
// there even though the OS has a working TTS engine. So the Capacitor
// native app speaks through @capacitor-community/text-to-speech (which
// calls Android's native TextToSpeech API directly) instead. The web/PWA
// build keeps using window.speechSynthesis, unchanged, below.
function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

function getSynth(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  if (!("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

export function isVoiceSupported(): boolean {
  if (isNativeApp()) return true;
  return getSynth() !== null;
}

let cachedVoice: SpeechSynthesisVoice | null = null;
let hasResolvedVoice = false;
let hasAttachedVoicesChangedListener = false;

function pickPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const english = voices.filter((voice) => voice.lang?.toLowerCase().startsWith("en"));
  const pool = english.length > 0 ? english : voices;

  return (
    pool.find((voice) => voice.lang?.toLowerCase() === "en-us" && voice.default) ??
    pool.find((voice) => voice.lang?.toLowerCase() === "en-us") ??
    pool.find((voice) => voice.default) ??
    pool[0]
  );
}

// Voice lists load asynchronously in some browsers (empty on the very first
// call, populated shortly after via the `voiceschanged` event). Resolve
// once and cache it; if it's not ready yet, fall back to the browser's
// default voice for now and try again next time — never block speech
// waiting for a voice list that may or may not show up.
function resolvePreferredVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  if (!hasAttachedVoicesChangedListener) {
    hasAttachedVoicesChangedListener = true;
    try {
      synth.addEventListener("voiceschanged", () => {
        hasResolvedVoice = false;
      });
    } catch {
      // If this browser doesn't support the event, every call just keeps
      // trying getVoices() directly below — still safe, just less cached.
    }
  }

  if (hasResolvedVoice) return cachedVoice;

  const voices = synth.getVoices();
  if (voices.length === 0) return null;

  cachedVoice = pickPreferredVoice(voices);
  hasResolvedVoice = true;
  return cachedVoice;
}

export interface SpeakOptions {
  // true (default): cancel anything currently speaking or queued first.
  // Use this for definitive, time-critical announcements (phase
  // transitions, completion) so they're never delayed behind stale speech.
  // false: queue after whatever is already speaking instead of cutting it
  // off. Use this for a rapid same-phase sequence (e.g. a "three, two,
  // one" countdown) so each word finishes naturally instead of the next
  // one interrupting it mid-word.
  interrupt?: boolean;
}

// Native (Android app): the plugin's own queueStrategy does the
// interrupt-vs-queue work atomically on the native side, so there's no
// need for the cancel()+setTimeout dance the web path below uses.
function speakNative(text: string, interrupt: boolean): void {
  loadTextToSpeech()
    .then(({ QueueStrategy, TextToSpeech }) =>
      TextToSpeech.speak({
        text,
        lang: "en-US",
        rate: SPEECH_RATE,
        pitch: SPEECH_PITCH,
        volume: 1,
        queueStrategy: interrupt ? QueueStrategy.Flush : QueueStrategy.Add,
      })
    )
    .catch(() => {
      // Voice guidance is optional; a failure here must never break the timer.
    });
}

function speakNow(text: string, interrupt: boolean): void {
  try {
    const synth = getSynth();
    if (!synth) return;
    if (interrupt) synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = SPEECH_RATE;
    utterance.pitch = SPEECH_PITCH;
    utterance.volume = 1;

    const voice = resolvePreferredVoice(synth);
    if (voice) utterance.voice = voice;

    synth.speak(utterance);
  } catch {
    // Voice guidance is optional; a failure here must never break the timer.
  }
}

export function speak(text: string, options: SpeakOptions = {}): void {
  const { interrupt = true } = options;

  if (isNativeApp()) {
    speakNative(text, interrupt);
    return;
  }

  if (!interrupt) {
    speakNow(text, false);
    return;
  }
  // Chrome has a known race where speak() called synchronously right after
  // cancel() can silently drop the new utterance. A near-zero deferral
  // avoids it without any perceptible delay or polling.
  const synth = getSynth();
  if (!synth) return;
  try {
    synth.cancel();
  } catch {
    // Best-effort; still attempt to speak below.
  }
  setTimeout(() => speakNow(text, false), 10);
}

// Speaks multiple lines in guaranteed order — cancels once, then enqueues
// every line from within the same deferred callback. Calling `speak()`
// (interrupting) immediately followed by more `speak()` calls (queued)
// is NOT safe for ordering: the interrupting call's cancel+speak is
// deferred to dodge the Chrome race above, but a queued call made in the
// same synchronous tick fires immediately and can enqueue first, playing
// out of order. Use this instead whenever an interrupting announcement is
// immediately followed by one or more lines that must play right after it
// (e.g. "Your workout will start now." then "Three").
export function speakSequence(lines: string[]): void {
  const nonEmpty = lines.filter((line) => line.trim().length > 0);
  if (nonEmpty.length === 0) return;

  if (isNativeApp()) {
    // The native queueStrategy guarantees order on its own: Flush the
    // first line (clears anything stale), then Add the rest behind it.
    nonEmpty.forEach((line, index) => speakNative(line, index === 0));
    return;
  }

  const synth = getSynth();
  if (!synth) return;
  try {
    synth.cancel();
  } catch {
    // Best-effort; still attempt to speak below.
  }
  setTimeout(() => {
    for (const line of nonEmpty) {
      speakNow(line, false);
    }
  }, 10);
}

export function cancelSpeech(): void {
  if (isNativeApp()) {
    loadTextToSpeech()
      .then(({ TextToSpeech }) => TextToSpeech.stop())
      .catch(() => {
        // Cancellation is best-effort only.
      });
    return;
  }
  try {
    getSynth()?.cancel();
  } catch {
    // Cancellation is best-effort only.
  }
}
