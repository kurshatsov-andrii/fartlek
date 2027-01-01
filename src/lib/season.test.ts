import { describe, expect, it } from "vitest";
import { inSeason, SEASON_YEARS } from "@/lib/season";

describe("season", () => {
  it("keeps 2026 out of upcoming listings", () => {
    expect(inSeason("2026-12-31")).toBe(false);
    expect(inSeason("2027-01-01")).toBe(true);
    expect(inSeason("2028-03-01")).toBe(true);
    expect(inSeason(null)).toBe(false);
    expect(SEASON_YEARS).not.toContain("2026");
  });
});
