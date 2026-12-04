import { createFileRoute } from "@tanstack/react-router";
import Partners from "@/pages/Partners";
import { pageHead } from "@/lib/route-head";

export const Route = createFileRoute("/partners/")({
  head: () => pageHead({
    title: "Партнери Фартлек",
    description: "Партнери Фартлек: SiS — харчування та гідратація для бігунів, Сервіс Страховки — спортивне страхування, FitLine — спортивне харчування, AMAZFIT — спортивні смартгодинники.",
    path: "/partners",
  }),
  component: Partners,
});
