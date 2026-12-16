import { createFileRoute, notFound } from "@tanstack/react-router";
import GoPage from "@/pages/GoPage";
import { listPublicGoPages } from "@/lib/go-pages.functions";
import { GO_MAIN_SLUG, goPlainIntro } from "@/lib/go-page-model";
import { pageHead } from "@/lib/route-head";
import { getSeoOverride } from "@/lib/page-seo.functions";

export const Route = createFileRoute("/go/$slug")({
  loader: async ({ params }) => {
    const pages = await listPublicGoPages();
    const page = pages.find((p) => p.slug === params.slug && p.slug !== GO_MAIN_SLUG);
    if (!page) throw notFound();
    const override = await getSeoOverride({ data: { path: `/go/${params.slug}` } });
    return { page, pages, override };
  },
  head: ({ loaderData, params }) => loaderData
    ? pageHead({
      title: `${loaderData.page.title.uk} | ГО Фартлек`,
      description: `${loaderData.page.lead.uk} ${goPlainIntro(loaderData.page.body.uk)}`.trim(),
      path: `/go/${params.slug}`,
      override: loaderData.override,
    })
    : { meta: [{ title: "Сторінка недоступна" }, { name: "robots", content: "noindex" }] },
  component: function GoSectionRoute() {
    const { page, pages } = Route.useLoaderData();
    return <GoPage page={page} pages={pages} />;
  },
});
