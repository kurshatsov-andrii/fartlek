import { describe, expect, it } from "vitest";
import { localizeDistances } from "@/lib/distances-lang";

describe("localizeDistances", () => {
  it("keeps Ukrainian distance labels untouched", () => {
    expect(localizeDistances("15 км, 6 км, естафета", "uk")).toBe("15 км, 6 км, естафета");
  });

  it("renders units and discipline words in English", () => {
    expect(localizeDistances("15 км, 6 км, естафета", "en")).toBe("15 km, 6 km, relay");
    expect(localizeDistances("Соло, Плавання, вело, біг", "en")).toBe("Solo, Swim, bike, run");
    expect(localizeDistances("25 × 400 м", "en")).toBe("25 × 400 m");
  });

  it("renders Spartan obstacle counts in English", () => {
    expect(localizeDistances("Sprint — 5 км + 20 перешкод", "en")).toBe("Sprint — 5 km + 20 obstacles");
  });

  it("returns an empty string when there is no distance data", () => {
    expect(localizeDistances(null, "en")).toBe("");
    expect(localizeDistances(undefined, "uk")).toBe("");
  });
});
