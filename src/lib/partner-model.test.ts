import { describe, expect, it } from "vitest";
import { emptyPartner, partnerSaveSchema, partnerText, readPartner } from "./partner-model";

describe("partner records", () => {
  it("keeps Ukrainian text when an English field is not supplied", () => {
    expect(partnerText({ uk: "Український партнер", en: "" }, "en")).toBe("Український партнер");
  });
  it("preserves both languages and brand placement when reading saved content", () => {
    const content = { ...emptyPartner(0).content, name: { uk: "MARATHONER", en: "MARATHONER" }, about: [{ uk: "Перший", en: "First" }, { uk: "Другий", en: "Second" }], brands: [{ uk: "ASICS", en: "ASICS" }], brandsAfter: 1, logo: "https://example.org/logo.jpg", url: "https://example.org" };
    expect(readPartner({ id: "saved-id", slug: "marathoner", position: 5, content })).toEqual({ ...content, id: "saved-id", slug: "marathoner", position: 5 });
  });
  it("rejects unsafe partner links", () => {
    const form = emptyPartner(0);
    expect(partnerSaveSchema.safeParse({ ...form, slug: "partner", content: { ...form.content, name: { uk: "Партнер", en: "Partner" }, logo: "https://example.org/logo.jpg", url: "javascript:alert(1)" } }).success).toBe(false);
  });
});