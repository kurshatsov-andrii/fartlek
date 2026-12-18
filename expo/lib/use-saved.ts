import { useCallback } from "react";

import { listSavedStarts, removeSavedStart, saveStart, type ListSavedStartsOutput } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { createSessionStore } from "@/lib/session-store";
import { startKey } from "@/lib/starts";
import { useToast } from "@/components/ui/Toast";

export type SavedStart = ListSavedStartsOutput["starts"][number];
type Source = "event" | "start" | "calendar";

const store = createSessionStore<SavedStart[]>("saved", [], async () => (await listSavedStarts()).starts);
const isSource = (source: string): source is Source => source === "event" || source === "start" || source === "calendar";
const byDate = (a: SavedStart, b: SavedStart) => a.date.localeCompare(b.date);

/** The signed-in person's saved starts, shared with the site. */
export function useSaved() {
  const { data: starts, status, signedIn, reload } = store.useStore();
  const toast = useToast();

  const isSaved = useCallback((start: { source: string; id: string }) => starts.some((s) => startKey(s) === startKey(start)), [starts]);

  /** Saves or removes at once and puts it back if the site did not take the change. */
  const toggle = useCallback(
    async (start: SavedStart) => {
      const source = start.source;
      if (!isSource(source)) return;
      const before = store.get().data;
      const was = before.some((s) => startKey(s) === startKey(start));
      store.set(was ? before.filter((s) => startKey(s) !== startKey(start)) : [...before, start].sort(byDate));
      success();
      try {
        if (was) await removeSavedStart({ source, id: start.id });
        else await saveStart({ source, id: start.id });
        toast.show({
          message: was ? "Прибрано зі збережених" : "Старт збережено",
          action: was ? { label: "Повернути", onPress: () => void toggle(start) } : undefined,
        });
      } catch {
        store.set(before);
        toast.show({ message: "Не вдалося зберегти зміну. Спробуйте ще раз" });
      }
    },
    [toast],
  );

  return { starts, status, signedIn, isSaved, toggle, reload };
}
