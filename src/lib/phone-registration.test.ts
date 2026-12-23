import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

vi.mock("@/lib/calendar-discovery", () => ({ kyivToday: () => "2026-12-18" }));
vi.mock("@/lib/api-route", () => ({ apiError: (status: number, message: string) => Object.assign(new Error(message), { status }) }));
const payment = vi.hoisted(() => ({ wfp: vi.fn(), liqpay: vi.fn() }));
vi.mock("@/lib/payment-create.server", () => ({ createWayForPayCheckout: payment.wfp, createLiqPayCheckout: payment.liqpay }));

import { RegisterInput } from "@/lib/api-schemas/registration";
import { registerForEvent, startPayment } from "./phone-registration.server";

function client(status: string, promoError: boolean = false, registrationStatus: string | null = null) {
  let registrations = 0;
  const from = vi.fn((table: string) => {
    const data = table === "events" ? { id: "event", event_date: "2027-05-01", status: "published", is_paid: true, registration_status: registrationStatus }
      : table === "profiles" ? { full_name: "Test", birth_date: "1990-01-01", gender: "male", city: "Київ" }
        : table === "distances" ? { id: "distance", price: 300, is_relay: false }
          : table === "athletes" ? { id: "athlete", full_name: "Test", birth_date: "1990-01-01", city: "Київ" }
            : table === "participant_consents" ? null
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
  const input = { id: "event", distanceId: "distance", participantId: "athlete", promoCode: "TEST", consent: { accepted: true as const, emergencyName: "Олена", emergencyPhone: "+380501112233" } };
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

const consent = { accepted: true as const, emergencyName: "Олена", emergencyPhone: "+380501112233" };

describe("consent before registration", () => {
  const entry = { id: "11111111-1111-4111-8111-111111111111", distanceId: "22222222-2222-4222-8222-222222222222", participantId: "33333333-3333-4333-8333-333333333333" };
  it("the phone cannot send an entry without an accepted consent and an emergency contact", () => {
    expect(RegisterInput.safeParse(entry).success).toBe(false);
    expect(RegisterInput.safeParse({ ...entry, consent: { ...consent, accepted: false } }).success).toBe(false);
    expect(RegisterInput.safeParse({ ...entry, consent: { ...consent, emergencyPhone: " " } }).success).toBe(false);
    expect(RegisterInput.safeParse({ ...entry, consent }).success).toBe(true);
  });
  it("an entry without a consent is refused before anything is saved, free or paid", async () => {
    const { db } = client("free");
    const unsigned = { id: "event", distanceId: "distance", participantId: "athlete" } as unknown as Parameters<typeof registerForEvent>[2];
    await expect(registerForEvent(db, "user", unsigned)).rejects.toThrow("CONSENT_REQUIRED");
    expect(db.from).not.toHaveBeenCalled();
  });
  it("the signed consent is saved with the new registration", async () => {
    const { db } = client("free");
    await registerForEvent(db, "user", { id: "event", distanceId: "distance", participantId: "athlete", consent });
    expect(db.from).toHaveBeenCalledWith("participant_consents");
  });
});

describe("phone registration before it opens", () => {
  it("an announced but not yet open registration is refused and nothing is saved", async () => {
    const { db, rpc } = client("free", false, "expected");
    await expect(registerForEvent(db, "user", { id: "event", distanceId: "distance", participantId: "athlete", consent })).rejects.toThrow("REGISTRATION_CLOSED");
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