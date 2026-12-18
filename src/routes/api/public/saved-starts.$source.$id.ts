import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";
import { StartSource } from "@/lib/api-schemas/start";
import { removeSavedStart } from "@/lib/phone-account.server";

export const Route = createFileRoute("/api/public/saved-starts/$source/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "removeSavedStart",
        summary: "Removes one start from the signed-in person's saved starts.",
        input: z.object({ source: StartSource, id: z.uuid() }),
        output: z.object({ saved: z.boolean() }),
        handler: async ({ input, supabase }) => {
          await removeSavedStart(supabase, input.source, input.id);
          return { saved: false };
        },
      }),
    ),
  },
});
