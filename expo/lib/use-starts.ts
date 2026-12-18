import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { listStarts, type ListStartsOutput } from "@/lib/api.gen";
import { BackendUnavailableError } from "@/lib/lovable-api";

export type Start = ListStartsOutput["starts"][number];
type Status = "loading" | "ready" | "error" | "unavailable";

const STORAGE_KEY = "fartlek:starts:v1";
let state: { starts: Start[]; status: Status } = { starts: [], status: "loading" };
let request: Promise<void> | null = null;
let restored = false;
const listeners = new Set<() => void>();

function set(next: Partial<typeof state>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

async function restore() {
  if (restored) return;
  restored = true;
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    // The last list fills the screen while the fresh one is on its way.
    if (saved && !state.starts.length) set({ starts: JSON.parse(saved) as Start[] });
  } catch {
    // Nothing saved yet.
  }
}

function load(): Promise<void> {
  request ??= (async () => {
    await restore();
    try {
      const { starts } = await listStarts();
      set({ starts, status: "ready" });
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(starts)).catch(() => {});
    } catch (error) {
      set({ status: error instanceof BackendUnavailableError ? "unavailable" : "error" });
    } finally {
      request = null;
    }
  })();
  return request;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => state;

/** The upcoming starts, shared by every screen and loaded once. */
export function useStarts() {
  const current = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (current.status === "loading") void load();
  }, [current.status]);
  const reload = useCallback(() => {
    if (state.status !== "ready") set({ status: "loading" });
    return load();
  }, []);
  return { ...current, reload };
}
