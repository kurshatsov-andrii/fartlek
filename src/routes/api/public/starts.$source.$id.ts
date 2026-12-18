import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { StartDetail, StartSource } from "@/lib/api-schemas/start";
import { getStartDetail, publicClient } from "@/lib/phone-starts.server";

export const Route = createFileRoute("/api/public/starts/$source/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getStart",
        summary: "One published start with its registration state and links.",
        public: true,
        input: z.object({ source: StartSource, id: z.uuid() }),
        output: StartDetail,
        handler: async ({ input, request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(/\/$/, "");
          const start = await getStartDetail(publicClient(), input.source, input.id, site);
          if (!start) throw apiError(404, "Start not found");
          return start;
        },
      }),
    ),
  },
});
