"use client";

import { useSyncExternalStore } from "react";
import type { HistoryRecord } from "@/lib/utils/history-storage";
import { getHistoryServerSnapshot, getHistorySnapshot, subscribeToHistory } from "@/lib/utils/history-storage";

export function useHistory(): HistoryRecord[] {
  return useSyncExternalStore(subscribeToHistory, getHistorySnapshot, getHistoryServerSnapshot);
}
