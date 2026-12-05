import { createFileRoute, notFound } from "@tanstack/react-router";
import PartnerDetails from "@/pages/PartnerDetails";
import { listPublicPartners } from "@/lib/partners.functions";
import { pageHead } from "@/lib/route-head";
import { getSeoOverride } from "@/lib/page-seo.functions";

export const Route = createFileRoute("/partners/$slug")({
  loader: async ({ params }) => {
    const partners = await listPublicPartners();
    const partner = partners.find((p) => p.slug === params.slug);
    if (!partner) throw notFound();
    const override = await getSeoOverride({ data: { path: `/partners/${params.slug}` } });
    return { partner, override };
  },
  head: ({ loaderData, params }) => loaderData
    ? pageHead({
      title: `${loaderData.partner.name.uk} — партнер Фартлек`,
      description: `${loaderData.partner.tagline.uk}. ${loaderData.partner.short.uk}`,
      path: `/partners/${params.slug}`,
      override: loaderData.override,
      image: loaderData.partner.logo.startsWith("https://") ? loaderData.partner.logo : null,
    })
    : { meta: [{ title: "Партнер не знайдений" }, { name: "robots", content: "noindex" }] },
  component: function PartnerRoute() { return <PartnerDetails partner={Route.useLoaderData().partner} />; },
});
