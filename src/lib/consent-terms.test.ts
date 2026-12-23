import { describe, expect, it } from "vitest";

import { consentProblem } from "./consent-terms";

describe("consent before registration on the site", () => {
  const contact = { emergencyName: "Олена", emergencyPhone: "+380501112233" };
  it("asks for the emergency contact first", () => {
    expect(consentProblem({ agreed: true, emergencyName: " ", emergencyPhone: "+380501112233" })).toBe("contact");
    expect(consentProblem({ agreed: true, emergencyName: "Олена", emergencyPhone: "" })).toBe("contact");
  });
  it("does not let registration go on until the box is ticked", () => {
    expect(consentProblem({ agreed: false, ...contact })).toBe("agree");
    expect(consentProblem({ agreed: true, ...contact })).toBeNull();
  });
});
