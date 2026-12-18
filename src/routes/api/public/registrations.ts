import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Registration } from "@/lib/api-schemas/account";
import { listRegistrations, siteOrigin } from "@/lib/phone-account.server";

export const Route = createFileRoute("/api/public/registrations")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listRegistrations",
        summary: "The signed-in person's registrations with their tickets.",
        output: z.object({ registrations: z.array(Registration) }),
        handler: async ({ supabase, userId, request }) => ({ registrations: await listRegistrations(supabase, userId, siteOrigin(request)) }),
      }),
    ),
  },
});
