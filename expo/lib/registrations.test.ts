import { expect, test } from "bun:test";

import { entriesForEvent, needsPayment, paymentLabel, splitRegistrations } from "./registrations";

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

test("someone already entered for an event is not offered registration again", () => {
  const regs = [
    { id: "a", eventId: "e1", status: "free" },
    { id: "b", eventId: "e2", status: "paid" },
    { id: "c", eventId: "e1", status: "pending" },
    { id: "d", eventId: "e3", status: "refunded" },
  ];
  expect(entriesForEvent(regs, "e1").map((r) => r.id)).toEqual(["a", "c"]);
  expect(entriesForEvent(regs, "e3")).toEqual([]);
  expect(entriesForEvent(regs, "e9")).toEqual([]);
});
