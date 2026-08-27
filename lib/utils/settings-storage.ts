const SOUND_KEY = "workout-timer:sound-enabled";
const HAPTICS_KEY = "workout-timer:haptics-enabled";
const AUTO_START_REST_KEY = "workout-timer:auto-start-rest-enabled";
const COUNTDOWN_KEY = "workout-timer:countdown-enabled";
const VOICE_COACH_KEY = "workout-timer:voice-coach-enabled";

function getBoolean(key: string, defaultValue: boolean): boolean {
  if (typeof window === "undefined") return defaultValue;
  const stored = window.localStorage.getItem(key);
  return stored === null ? defaultValue : stored === "true";
}

function setBoolean(key: string, value: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, String(value));
}

export function getSoundEnabled(): boolean {
  return getBoolean(SOUND_KEY, true);
}

export function setSoundEnabled(enabled: boolean): void {
  setBoolean(SOUND_KEY, enabled);
}

export function getHapticsEnabled(): boolean {
  return getBoolean(HAPTICS_KEY, true);
}

export function setHapticsEnabled(enabled: boolean): void {
  setBoolean(HAPTICS_KEY, enabled);
}

export function getAutoStartRestEnabled(): boolean {
  return getBoolean(AUTO_START_REST_KEY, true);
}

export function setAutoStartRestEnabled(enabled: boolean): void {
  setBoolean(AUTO_START_REST_KEY, enabled);
}

export function getCountdownEnabled(): boolean {
  return getBoolean(COUNTDOWN_KEY, true);
}

export function setCountdownEnabled(enabled: boolean): void {
  setBoolean(COUNTDOWN_KEY, enabled);
}

export function getVoiceCoachEnabled(): boolean {
  return getBoolean(VOICE_COACH_KEY, false);
}

export function setVoiceCoachEnabled(enabled: boolean): void {
  setBoolean(VOICE_COACH_KEY, enabled);
}
