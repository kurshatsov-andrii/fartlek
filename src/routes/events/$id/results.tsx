import { createFileRoute } from "@tanstack/react-router";
import EventResults from "@/pages/EventResults";
import { getSeoOverride } from "@/lib/page-seo.functions";
import { pageHead } from "@/lib/route-head";

export const Route = createFileRoute("/events/$id/results")({
  loader: ({ params }) => getSeoOverride({ data: { path: `/events/${params.id}/results` } }),
  head: ({ params, loaderData }) =>
    pageHead({
      title: "Результати події | Фартлек",
      description: "Офіційні результати події на платформі Фартлек: місця, час і учасники за дистанціями.",
      path: `/events/${params.id}/results`,
      override: loaderData ?? null,
    }),
  component: EventResults,
});
