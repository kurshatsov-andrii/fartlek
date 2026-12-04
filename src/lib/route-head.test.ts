import { describe, expect, it } from "vitest";
import { pageHead } from "./route-head";

describe("pageHead SEO overrides", () => {
  it("uses the saved title and description instead of the page defaults", () => {
    const title = "Партнери Фартлек — спортхарчування, годинники та страхування";
    const description = "Партнери Фартлек: Amazfit, FitLine, SiS та спортивне страхування.";
    const head = pageHead({
      title: "Партнери Фартлек",
      description: "Стандартний опис",
      path: "/partners",
      override: { title, description },
    });

    expect(head.meta).toContainEqual({ title });
    expect(head.meta).toContainEqual({ name: "description", content: description });
    expect(head.meta).toContainEqual({ property: "og:title", content: title });
    expect(head.meta).toContainEqual({ property: "og:description", content: description });
  });
});
