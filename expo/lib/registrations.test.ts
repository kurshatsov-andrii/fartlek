import { expect, test } from "bun:test";

import { needsPayment, paymentLabel, splitRegistrations } from "./registrations";

test("registrations split into upcoming soonest first and finished newest first", () => {
  const regs = ["2026-11-01", "2027-03-14", "2026-12-20", "2026-12-18", "2026-05-09"].map((date) => ({ date, status: "paid" }));
  const { upcoming, past } = splitRegistrations(regs, "2026-12-18");
  expect(upcoming.map((r) => r.date)).toEqual(["2026-12-18", "2026-12-20", "2027-03-14"]);
  expect(past.map((r) => r.date)).toEqual(["2026-11-01", "2026-05-09"]);
});

test("only unpaid registrations ask for payment", () => {
  expect(["pending", "failed", "paid", "free", "refunded"].map(needsPayment)).toEqual([true, true, false, false, false]);
});

test("an unknown payment state is not named as paid or unpaid", () => {
  expect(paymentLabel("free")).toBe("Безкоштовна участь");
  expect(paymentLabel("__unknown__")).toBe("Стан оплати — на сайті");
});
