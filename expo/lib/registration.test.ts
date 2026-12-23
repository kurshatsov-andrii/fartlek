import { expect, test } from "bun:test";

import { amountDue, canPick, consentSigned, firstPickable, money, problemText } from "./registration";

const distance = (id: string, over: Partial<{ spotsLeft: number | null; siteOnly: boolean }> = {}) => ({ id, price: 300, spotsLeft: null, siteOnly: false, ...over });

test("a full distance and a relay cannot be picked in the app", () => {
  expect(canPick(distance("a"))).toBe(true);
  expect(canPick(distance("b", { spotsLeft: 3 }))).toBe(true);
  expect(canPick(distance("c", { spotsLeft: 0 }))).toBe(false);
  expect(canPick(distance("d", { siteOnly: true }))).toBe(false);
});

test("the first distance with room is chosen to start with", () => {
  expect(firstPickable([distance("full", { spotsLeft: 0 }), distance("relay", { siteOnly: true }), distance("ok")])?.id).toBe("ok");
  expect(firstPickable([distance("full", { spotsLeft: 0 })])).toBeUndefined();
});

test("a promo code lowers the amount but never below zero", () => {
  expect(amountDue(300, 0)).toBe(300);
  expect(amountDue(300, 45.5)).toBe(254.5);
  expect(amountDue(300, 500)).toBe(0);
  expect(money(254.5)).toBe("254.50 грн");
  expect(money(300)).toBe("300 грн");
});

test("a refusal from the server is said in plain words, anything else by the fallback", () => {
  expect(problemText({ body: { error: "DISTANCE_FULL" } }, "x")).toBe("На цій дистанції вже немає вільних місць");
  expect(problemText(new Error("network"), "Не вдалося зареєструватися")).toBe("Не вдалося зареєструватися");
});

test("registration waits for an opened, accepted consent with an emergency contact", () => {
  const contact = { emergencyName: "Олена", emergencyPhone: "+380501112233" };
  expect(consentSigned({ accepted: false, ...contact })).toBe(false);
  expect(consentSigned({ accepted: true, emergencyName: " ", emergencyPhone: "+380501112233" })).toBe(false);
  expect(consentSigned({ accepted: true, emergencyName: "Олена", emergencyPhone: "" })).toBe(false);
  expect(consentSigned({ accepted: true, ...contact })).toBe(true);
});
