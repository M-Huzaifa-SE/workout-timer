"use client";

import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;

export interface PersistedBooleanController {
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => boolean;
  getServerSnapshot: () => boolean;
  set: (next: boolean) => void;
}

export function createBooleanSettingController(
  getStored: () => boolean,
  setStored: (value: boolean) => void,
  serverDefault: boolean
): PersistedBooleanController {
  const listeners = new Set<Listener>();

  function emitChange(): void {
    listeners.forEach((listener) => listener());
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: getStored,
    getServerSnapshot: () => serverDefault,
    set(next) {
      setStored(next);
      emitChange();
    },
  };
}

export function usePersistedBoolean(controller: PersistedBooleanController): [boolean, (next: boolean) => void] {
  const value = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getServerSnapshot);
  const setValue = useCallback((next: boolean) => controller.set(next), [controller]);
  return [value, setValue];
}
