import { describe, expect, it } from "vitest";
import { goFieldsToTranslate, goPath, goPlainIntro, goSaveSchema, goText, parseGoBody, type GoContent } from "./go-page-model";

const content = (): GoContent => ({ nav: { uk: "Членство", en: "Membership" }, title: { uk: "Заголовок", en: "Title" }, lead: { uk: "Підзаголовок", en: "Lead" }, body: { uk: "Текст", en: "Text" } });

describe("NGO section pages", () => {
  it("serves the main page at /go and the others below it", () => {
    expect(goPath("main")).toBe("/go");
    expect(goPath("chlenstvo")).toBe("/go/chlenstvo");
    expect(goPath("zvity")).toBe("/go/zvity");
  });
  it("falls back to Ukrainian when the English text is missing", () => {
    expect(goText({ uk: "Звіти", en: " " }, "en")).toBe("Звіти");
  });
  it("splits page text into headings, lists, a divider and paragraphs", () => {
    expect(parseGoBody("Вступ\n\n## Хто?\n- раз\n- два\n\n1. Перший\n2. Другий\n---\n### Малий\nКінець")).toEqual([
      { type: "p", text: "Вступ" }, { type: "h2", text: "Хто?" }, { type: "ul", items: ["раз", "два"] },
      { type: "ol", items: ["Перший", "Другий"] }, { type: "hr" }, { type: "h3", text: "Малий" }, { type: "p", text: "Кінець" },
    ]);
  });
  it("builds the description from the first paragraph without formatting marks", () => {
    expect(goPlainIntro("## Розділ\n**Статус:** дивись [календар](/calendar) тут\n\nДругий")).toBe("Статус: дивись календар тут");
  });
  it("translates only empty English fields and fields whose Ukrainian text changed", () => {
    const saved = content();
    const current = content();
    current.body.uk = "Новий текст";
    current.lead.en = "";
    current.title = { uk: "Інший заголовок", en: "My own title" };
    expect(goFieldsToTranslate(current, saved)).toEqual(["lead", "body"]);
  });
  it("requires a Ukrainian title", () => {
    const empty = content();
    empty.title.uk = " ";
    expect(goSaveSchema.safeParse({ id: "2f1a4c1e-8f3b-4c55-9d2e-0a1b2c3d4e5f", content: empty }).success).toBe(false);
  });
});
