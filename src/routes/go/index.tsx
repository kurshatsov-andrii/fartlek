import { createFileRoute, notFound } from "@tanstack/react-router";
import GoPage from "@/pages/GoPage";
import { listPublicGoPages } from "@/lib/go-pages.functions";
import { GO_MAIN_SLUG, goPlainIntro } from "@/lib/go-page-model";
import { pageHead } from "@/lib/route-head";
import { getSeoOverride } from "@/lib/page-seo.functions";

export const Route = createFileRoute("/go/")({
  loader: async () => {
    const [pages, override] = await Promise.all([listPublicGoPages(), getSeoOverride({ data: { path: "/go" } })]);
    const page = pages.find((p) => p.slug === GO_MAIN_SLUG);
    if (!page) throw notFound();
    return { page, pages, override };
  },
  head: ({ loaderData }) => loaderData
    ? pageHead({
      title: loaderData.page.title.uk,
      description: `${loaderData.page.lead.uk} ${goPlainIntro(loaderData.page.body.uk)}`.trim(),
      path: "/go",
      override: loaderData.override,
    })
    : { meta: [{ title: "Сторінка недоступна" }, { name: "robots", content: "noindex" }] },
  component: function GoIndexRoute() {
    const { page, pages } = Route.useLoaderData();
    return <GoPage page={page} pages={pages} />;
  },
});
