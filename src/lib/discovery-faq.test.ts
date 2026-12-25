import { describe, expect, it } from "vitest";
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
  it("has questions for marathons, half marathons, trails and triathlon only", () => {
    for (const c of ["marathon", "half_marathon", "trail", "triathlon"] as const) expect(categoryFaq(c, "uk").length).toBeGreaterThan(3);
    expect(categoryFaq("run", "uk")).toEqual([]);
  });
});
