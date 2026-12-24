import { createFileRoute } from "@tanstack/react-router";
import ForOrganizers from "@/pages/ForOrganizers";
import { getSeoOverride } from "@/lib/page-seo.functions";
import { pageHead } from "@/lib/route-head";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";

const PATH = "/for-organizers";

export const Route = createFileRoute("/for-organizers")({
  loader: () => getSeoOverride({ data: { path: PATH } }),
  head: ({ loaderData }) =>
    ({ ...pageHead({
      title: 'Послуги для організаторів змагань 2027 | Фартлек',
      description:
        'Безкоштовна сторінка клубу й подія в календарі, повне рекламне розміщення та реєстрація на змагання через Фартлек. Умови й ціни для організаторів на 2027 рік.',
      path: PATH,
      override: loaderData ?? null,
    }), scripts: [jsonLdScript(breadcrumbJsonLd([{ name: "Головна", path: "/" }, { name: "Організаторам", path: PATH }]))] }),
  component: ForOrganizers,
});
