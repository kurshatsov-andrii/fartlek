import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { StartSource, StartSummary } from "@/lib/api-schemas/start";
import { listSavedStarts, saveStart, siteOrigin } from "@/lib/phone-account.server";

export const Route = createFileRoute("/api/public/saved-starts")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSavedStarts",
        summary: "The signed-in person's saved starts, the same ones as on the site.",
        output: z.object({ starts: z.array(StartSummary) }),
        handler: async ({ supabase, request }) => ({ starts: await listSavedStarts(supabase, siteOrigin(request)) }),
      }),
      apiPost({
        name: "saveStart",
        summary: "Saves one published start for the signed-in person.",
        input: z.object({ source: StartSource, id: z.uuid() }),
        output: z.object({ saved: z.boolean() }),
        handler: async ({ input, supabase, userId, request }) => {
          if (!(await saveStart(supabase, userId, input.source, input.id, siteOrigin(request)))) throw apiError(404, "Start not found");
          return { saved: true };
        },
      }),
    ),
  },
});
