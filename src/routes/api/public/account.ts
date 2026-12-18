import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Account } from "@/lib/api-schemas/account";
import { getAccount } from "@/lib/phone-account.server";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAccount",
        summary: "The signed-in person's name and email.",
        output: Account,
        handler: ({ supabase, userId }) => getAccount(supabase, userId),
      }),
    ),
  },
});
