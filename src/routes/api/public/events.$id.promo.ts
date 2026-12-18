import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { PromoCheck } from "@/lib/api-schemas/registration";
import { checkPromoCode } from "@/lib/phone-registration.server";

export const Route = createFileRoute("/api/public/events/$id/promo")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "checkPromoCode",
        summary: "What a promo code takes off the price of one distance for the signed-in person.",
        input: z.object({ id: z.uuid(), distanceId: z.uuid(), code: z.string().trim().min(1).max(64) }),
        output: PromoCheck,
        handler: async ({ input, supabase }) => checkPromoCode(supabase, input.id, input.distanceId, input.code),
      }),
    ),
  },
});
