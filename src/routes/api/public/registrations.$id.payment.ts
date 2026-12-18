import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { PaymentLink } from "@/lib/api-schemas/registration";
import { siteOrigin } from "@/lib/phone-account.server";
import { startPayment } from "@/lib/phone-registration.server";

export const Route = createFileRoute("/api/public/registrations/$id/payment")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "startPayment",
        summary: "Opens payment for the signed-in person's own unpaid registration.",
        input: z.object({ id: z.uuid() }),
        output: PaymentLink,
        handler: async ({ input, supabase, userId, request }) => startPayment(supabase, userId, input.id, siteOrigin(request)),
      }),
    ),
  },
});
