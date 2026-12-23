import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { RegisterInput, RegisterResult, RegistrationOptions } from "@/lib/api-schemas/registration";
import { siteOrigin } from "@/lib/phone-account.server";
import { getRegistrationOptions, registerForEvent } from "@/lib/phone-registration.server";

export const Route = createFileRoute("/api/public/events/$id/registration")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getRegistrationOptions",
        summary: "Distances, participants and prices the signed-in person can register with for one event.",
        input: z.object({ id: z.uuid() }),
        output: RegistrationOptions,
        handler: async ({ input, supabase, userId, request }) => getRegistrationOptions(supabase, userId, input.id, siteOrigin(request)),
      }),
      apiPost({
        name: "registerForEvent",
        summary: "Registers one of the signed-in person's participants for a distance of an event.",
        input: RegisterInput,
        output: RegisterResult,
        handler: async ({ input, supabase, userId, request }) =>
          registerForEvent(supabase, userId, input, {
            ip: request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
            userAgent: request.headers.get("user-agent"),
          }),
      }),
    ),
  },
});
