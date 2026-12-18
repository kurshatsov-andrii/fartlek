import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { StartSummary } from "@/lib/api-schemas/start";
import { listUpcomingStarts, publicClient } from "@/lib/phone-starts.server";

export const Route = createFileRoute("/api/public/starts")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStarts",
        summary: "Upcoming starts from the public calendar, earliest first.",
        public: true,
        output: z.object({ starts: z.array(StartSummary) }),
        handler: async () => ({ starts: await listUpcomingStarts(publicClient()) }),
      }),
    ),
  },
});
