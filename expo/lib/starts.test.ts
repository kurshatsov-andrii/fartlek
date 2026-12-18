import { expect, test } from "bun:test";

import { groupByMonth, inFamily, matchesSearch, soonLabel, startsCount } from "./starts";

const start = (over: Partial<Parameters<typeof matchesSearch>[0]>) => ({
  source: "calendar", id: "1", title: "Winter Trail", date: "2026-12-19", location: "Брюховичі, Львівська", city: "Брюховичі",
  distances: "10 км", organizer: "Ліга Доброго Бігу", category: "trail", ...over,
});

test("starts are grouped by month in date order", () => {
  const groups = groupByMonth([start({ date: "2027-01-17" }), start({ date: "2026-12-19" }), start({ date: "2026-12-20" })]);
  expect(groups.map((g) => [g.title, g.data.length])).toEqual([["Грудень 2026", 2], ["Січень 2027", 1]]);
});

test("search needs every word, in the title, place or organizer", () => {
  expect(matchesSearch(start({}), "trail брюховичі")).toBe(true);
  expect(matchesSearch(start({}), "ліга")).toBe(true);
  expect(matchesSearch(start({}), "trail київ")).toBe(false);
});

test("only the coming week gets a countdown", () => {
  expect(soonLabel("2026-12-18", "2026-12-18")).toBe("сьогодні");
  expect(soonLabel("2026-12-19", "2026-12-18")).toBe("завтра");
  expect(soonLabel("2026-12-21", "2026-12-18")).toBe("через 3 дні");
  expect(soonLabel("2026-12-30", "2026-12-18")).toBeNull();
});

test("sport families and counts", () => {
  expect(inFamily("half_marathon", "run")).toBe(true);
  expect(inFamily("ski", "other")).toBe(true);
  expect(inFamily("trail", "run")).toBe(false);
  expect([1, 3, 5, 12, 21].map(startsCount)).toEqual(["1 старт", "3 старти", "5 стартів", "12 стартів", "21 старт"]);
});
