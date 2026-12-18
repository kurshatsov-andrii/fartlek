import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

vi.mock("@/lib/calendar-discovery", () => ({ kyivToday: () => "2026-12-18" }));
vi.mock("@/lib/api-route", () => ({ apiError: (status: number, message: string) => Object.assign(new Error(message), { status }) }));
const payment = vi.hoisted(() => ({ wfp: vi.fn(), liqpay: vi.fn() }));
vi.mock("@/lib/payment-create.server", () => ({ createWayForPayCheckout: payment.wfp, createLiqPayCheckout: payment.liqpay }));

import { registerForEvent, startPayment } from "./phone-registration.server";

function client(status: string, promoError: boolean = false, registrationStatus: string | null = null) {
  let registrations = 0;
  const from = vi.fn((table: string) => {
    const data = table === "events" ? { id: "event", event_date: "2027-05-01", status: "published", is_paid: true, registration_status: registrationStatus }
      : table === "profiles" ? { full_name: "Test", birth_date: "1990-01-01", gender: "male", city: "Київ" }
        : table === "distances" ? { id: "distance", price: 300, is_relay: false }
          : table === "athletes" ? { id: "athlete" }
            : ++registrations === 1 ? [] : registrations === 2 ? { id: "registration" } : { payment_status: status };
    const result = { data, error: null };
    const query = { select: vi.fn(), eq: vi.fn(), in: vi.fn(), insert: vi.fn(), maybeSingle: vi.fn(), single: vi.fn(), limit: vi.fn() };
    for (const key of ["select", "eq", "in", "insert"] as const) query[key].mockReturnValue(query);
    for (const key of ["maybeSingle", "single", "limit"] as const) query[key].mockResolvedValue(result);
    return query;
  });
  const rpc = vi.fn().mockResolvedValue({ data: promoError ? null : [{ final_price: status === "free" ? 0 : 150 }], error: promoError ? { message: "PROMO_ALREADY_USED" } : null });
  return { db: { from, rpc } as unknown as SupabaseClient<Database>, rpc };
}

describe("phone registration promos", () => {
  const input = { id: "event", distanceId: "distance", participantId: "athlete", promoCode: "TEST" };
  it("a full discount reads the confirmed free status and does not require payment", async () => {
    const { db, rpc } = client("free");
    await expect(registerForEvent(db, "user", input)).resolves.toEqual({ registrationId: "registration", needsPayment: false, promoApplied: true });
    expect(rpc).toHaveBeenCalledWith("apply_promo_code", expect.objectContaining({ _base_price: 300, _registration_id: "registration" }));
  });
  it("a partial discount still requires payment", async () => {
    await expect(registerForEvent(client("pending").db, "user", input)).resolves.toMatchObject({ needsPayment: true, promoApplied: true });
  });
  it("a rejected promo leaves a registration and reports the unapplied discount", async () => {
    await expect(registerForEvent(client("pending", true).db, "user", input)).resolves.toEqual({ registrationId: "registration", needsPayment: true, promoApplied: false });
  });
});

describe("phone registration before it opens", () => {
  it("an announced but not yet open registration is refused and nothing is saved", async () => {
    const { db, rpc } = client("free", false, "expected");
    await expect(registerForEvent(db, "user", { id: "event", distanceId: "distance", participantId: "athlete" })).rejects.toThrow("REGISTRATION_CLOSED");
    expect(db.from).not.toHaveBeenCalledWith("registrations");
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("phone payment failures", () => {
  beforeEach(() => vi.clearAllMocks());
  const db = { from: () => { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: { payment_status: "pending", events: null }, error: null }) }; return q; } } as unknown as SupabaseClient<Database>;
  it("does not call a provider outage missing configuration", async () => {
    payment.wfp.mockResolvedValue({ error: "Provider unavailable" });
    await expect(startPayment(db, "user", "reg", "https://example.org")).rejects.toThrow("PAYMENT_FAILED");
    expect(payment.liqpay).not.toHaveBeenCalled();
  });
  it("reports missing configuration only when both providers lack it", async () => {
    payment.wfp.mockResolvedValue({ error: "Організатор не налаштував реквізити WayForPay" });
    payment.liqpay.mockResolvedValue({ error: "Організатор не налаштував реквізити LiqPay" });
    await expect(startPayment(db, "user", "reg", "https://example.org")).rejects.toThrow("PAYMENT_UNAVAILABLE");
  });
});