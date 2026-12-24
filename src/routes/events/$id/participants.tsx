import { createFileRoute } from "@tanstack/react-router";
import Participants from "@/pages/Participants";
import { getSeoOverride } from "@/lib/page-seo.functions";
import { pageHead } from "@/lib/route-head";

export const Route = createFileRoute("/events/$id/participants")({
  loader: ({ params }) => getSeoOverride({ data: { path: `/events/${params.id}/participants` } }),
  head: ({ params, loaderData }) =>
    pageHead({
      title: "Учасники події | Фартлек",
      description: "Список зареєстрованих учасників події на платформі Фартлек за дистанціями.",
      path: `/events/${params.id}/participants`,
      override: loaderData ?? null,
    }),
  component: Participants,
});
