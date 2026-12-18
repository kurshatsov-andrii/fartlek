import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { SiteLinks } from "@/lib/api-schemas/account";
import { siteOrigin } from "@/lib/phone-account.server";

export const Route = createFileRoute("/api/public/site-links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSiteLinks",
        summary: "The site pages the app sends people to: the account page and the privacy policy.",
        public: true,
        output: SiteLinks,
        handler: ({ request }) => {
          const site = siteOrigin(request);
          return { accountUrl: `${site}/auth`, privacyUrl: `${site}/privacy` };
        },
      }),
    ),
  },
});
