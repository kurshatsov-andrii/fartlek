import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { BackendUnavailableError } from "@/lib/lovable-api";
import { useSession } from "@/lib/supabase-auth";

export type SessionStatus = "signedOut" | "loading" | "ready" | "error" | "unavailable";

/** Data that belongs to the signed-in person: kept on the phone per account and dropped when they sign out. */
export function createSessionStore<T>(name: string, empty: T, fetcher: () => Promise<T>) {
  let state: { userId: string | null; data: T; status: SessionStatus } = { userId: null, data: empty, status: "signedOut" };
  let request: Promise<void> | null = null;
  const listeners = new Set<() => void>();
  const key = (userId: string) => `fartlek:${name}:${userId}`;

  function set(next: Partial<typeof state>) {
    state = { ...state, ...next };
    for (const listener of listeners) listener();
  }

  function load(): Promise<void> {
    const userId = state.userId;
    if (!userId) return Promise.resolve();
    request ??= (async () => {
      try {
        const data = await fetcher();
        // The answer belongs to whoever asked; someone else may have signed in meanwhile.
        if (state.userId !== userId) return;
        set({ data, status: "ready" });
        AsyncStorage.setItem(key(userId), JSON.stringify(data)).catch(() => {});
      } catch (error) {
        if (state.userId === userId) set({ status: error instanceof BackendUnavailableError ? "unavailable" : "error" });
      } finally {
        request = null;
      }
    })();
    return request;
  }

  async function follow(userId: string | null) {
    if (userId === state.userId) return;
    const previous = state.userId;
    request = null;
    set({ userId, data: empty, status: userId ? "loading" : "signedOut" });
    if (previous) AsyncStorage.removeItem(key(previous)).catch(() => {});
    if (!userId) return;
    try {
      const saved = await AsyncStorage.getItem(key(userId));
      // The last known list fills the screen, also without a connection.
      if (saved && state.userId === userId && state.status === "loading") set({ data: JSON.parse(saved) as T });
    } catch {
      // Nothing kept yet.
    }
    await load();
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const snapshot = () => state;

  function useStore() {
    const { session, loading: sessionLoading } = useSession();
    const userId = session?.user.id ?? null;
    const current = useSyncExternalStore(subscribe, snapshot, snapshot);
    useEffect(() => {
      if (!sessionLoading) void follow(userId);
    }, [userId, sessionLoading]);
    const reload = useCallback(() => {
      if (state.status === "error" || state.status === "unavailable") set({ status: "loading" });
      return load();
    }, []);
    // Until the phone has read who is signed in, the screen waits rather than offering sign-in.
    const status: SessionStatus = sessionLoading || userId !== current.userId ? (userId || sessionLoading ? "loading" : "signedOut") : current.status;
    return { data: userId === current.userId ? current.data : empty, status, signedIn: Boolean(userId), reload };
  }

  return { useStore, get: () => state, set: (data: T) => set({ data }), load };
}
