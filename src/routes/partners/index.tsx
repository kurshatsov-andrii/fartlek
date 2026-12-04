import { createFileRoute } from "@tanstack/react-router";
import Partners from "@/pages/Partners";
import { pageHead } from "@/lib/route-head";
import { getSeoOverride } from "@/lib/page-seo.functions";

export const Route = createFileRoute("/partners/")({
  loader: () => getSeoOverride({ data: { path: "/partners" } }),
  head: ({ loaderData }) => pageHead({
    title: "Партнери Фартлек",
    description: "Партнери Фартлек: SiS — харчування та гідратація для бігунів, Сервіс Страховки — спортивне страхування, FitLine — спортивне харчування, AMAZFIT — спортивні смартгодинники, PROTECTOR® — спортивні шкарпетки та екіпірування, MARATHONER — спортивне взуття та екіпірування.",
    path: "/partners",
    override: loaderData,
  }),
  component: Partners,
});
