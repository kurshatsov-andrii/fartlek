import { createFileRoute, notFound } from "@tanstack/react-router";
import PartnerDetails from "@/pages/PartnerDetails";
import { getPartner } from "@/lib/partners";
import { pageHead } from "@/lib/route-head";

export const Route = createFileRoute("/partners/$slug")({
  loader: ({ params }) => {
    const partner = getPartner(params.slug);
    if (!partner) throw notFound();
    return partner;
  },
  head: ({ loaderData, params }) => loaderData
    ? pageHead({ title: `${loaderData.name.uk} — партнер Фартлек`, description: `${loaderData.tagline.uk}. ${loaderData.short.uk}`, path: `/partners/${params.slug}` })
    : { meta: [{ title: "Партнер не знайдений" }, { name: "robots", content: "noindex" }] },
  component: function PartnerRoute() { return <PartnerDetails partner={Route.useLoaderData()} />; },
});
