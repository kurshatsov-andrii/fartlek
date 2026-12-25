import { describe, expect, it } from "vitest";
import { EVENT_CATEGORIES } from "./i18n";
import { calendarFaq, categoryFaq, seasonSummary } from "./discovery-faq";

const rows = [
  { title: "Past 2027", event_date: "2027-01-01", location: "Київ" },
  { title: "B", event_date: "2027-05-02", location: null },
  { title: "A", event_date: "2027-03-07", location: "Дніпро" },
  { title: "Old", event_date: "2026-10-01", location: "Харків" },
];

describe("seasonSummary", () => {
  it("counts only the season year", () => expect(seasonSummary(rows).total).toBe(3));
  it("does not name individual starts in the season answer", () => {
    const items = calendarFaq({ lang: "uk", summary: seasonSummary(rows), cities: [] });
    expect(JSON.stringify(items)).not.toContain("Past 2027");
  });
});

describe("calendar and category questions", () => {
  it("says so when a city has no season starts instead of inventing them", () => {
    const items = calendarFaq({ lang: "uk", summary: seasonSummary([]), city: { scope: "khust", ukGen: "Хуста", en: "Khust" }, cities: [] });
    expect(JSON.stringify(items)).toContain("ще не опубліковано");
  });
  it("has questions in both languages for every category", () => {
    for (const c of EVENT_CATEGORIES) {
      for (const lang of ["uk", "en"] as const) {
        const items = categoryFaq(c, lang);
        expect(items.length, `${c} ${lang}`).toBeGreaterThanOrEqual(3);
        expect(new Set(items.map((i) => i.q)).size).toBe(items.length);
        expect(/[а-яіїє]/i.test(JSON.stringify(items))).toBe(lang === "uk");
      }
    }
  });
  it("links only to existing category pages", () => {
    const targets = EVENT_CATEGORIES.flatMap((c) => categoryFaq(c, "uk")).flatMap((i) => i.a)
      .flatMap((p) => (typeof p === "string" ? [] : [p.to])).filter((to) => to.startsWith("/category/"));
    for (const to of targets) expect(EVENT_CATEGORIES as readonly string[]).toContain(to.replace("/category/", ""));
  });
});
