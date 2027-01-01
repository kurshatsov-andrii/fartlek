import { expect, test } from "vitest";
import { matchesCalendarScope } from "@/lib/calendar-discovery";
test("dnipro scope", () => {
  expect(matchesCalendarScope("Дніпро, Дніпропетровська область", "dnipro")).toBe(true);
  expect(matchesCalendarScope("Дніпро, Кав'ярня Floyd, Дніпропетровська", "dnipro")).toBe(true);
  expect(matchesCalendarScope("Кривий Ріг, Дніпропетровська", "dnipro")).toBe(false);
  expect(matchesCalendarScope("Кривий Ріг, Дніпропетровська", "kryvyi-rih")).toBe(true);
});
