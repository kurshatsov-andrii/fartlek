import { describe, expect, it } from "vitest";
import { articleSource, needsArticleTranslation } from "./article-translations";

describe("automatic blog and tip translation", () => {
  const source = articleSource({ title: "Фартлек", content: "Пробіжка 22 км" });
  const translated = { title_en: "Fartlek", content_en: "22 km run" };
  it("translates every newly added article", () => {
    expect(needsArticleTranslation(source)).toBe(true);
  });
  it("translates existing articles missing English content", () => {
    expect(needsArticleTranslation(source, source, { title_en: "Fartlek" })).toBe(true);
  });
  it("preserves existing translation on unrelated edits", () => {
    expect(needsArticleTranslation(source, source, translated)).toBe(false);
  });
  it("refreshes English when Ukrainian content changes", () => {
    expect(needsArticleTranslation(articleSource({ ...source, content: "Пробіжка 23 км" }), source, translated)).toBe(true);
  });
  it("includes both video captions for tips", () => {
    const tip = articleSource({ title: "Біг", youtube_title_2: "Друге відео" });
    expect(needsArticleTranslation(tip, tip, { title_en: "Running" })).toBe(true);
  });
});