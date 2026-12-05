import { createFileRoute } from "@tanstack/react-router";
import Partners from "@/pages/Partners";
import { pageHead } from "@/lib/route-head";
import { getSeoOverride } from "@/lib/page-seo.functions";
import { listPublicPartners } from "@/lib/partners.functions";

export const Route = createFileRoute("/partners/")({
  loader: async () => {
    const [partners, override] = await Promise.all([listPublicPartners(), getSeoOverride({ data: { path: "/partners" } })]);
    return { partners, override };
  },
  head: ({ loaderData }) => pageHead({
    title: "Партнери Фартлек",
    description: "Партнери Фартлек: SiS — харчування та гідратація для бігунів, Сервіс Страховки — спортивне страхування, FitLine — спортивне харчування, AMAZFIT — спортивні смартгодинники, PROTECTOR® — спортивні шкарпетки та екіпірування, MARATHONER — спортивне взуття та екіпірування.",
    path: "/partners",
    override: loaderData?.override,
  }),
  component: function PartnersRoute() { return <Partners partners={Route.useLoaderData().partners} />; },
});
