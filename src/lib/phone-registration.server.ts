// Registration for a platform event from the phone app: the same rows, checks and payment as the site's event page.
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { apiError } from "@/lib/api-route";
import type { RegisterInputData, RegistrationOptionsData } from "@/lib/api-schemas/registration";
import { kyivToday } from "@/lib/calendar-discovery";
import { CONSENT_CLAUSES, CONSENT_INTRO, CONSENT_TITLE, CONSENT_VERSION } from "@/lib/consent-terms";
import { acceptsRegistration } from "@/lib/registration-status";

type Client = SupabaseClient<Database>;

const EVENT_FIELDS = "id,slug,title,event_date,location,is_paid,status,payment_url,registration_closed,registration_status,registration_opens_on,registration_open_until,max_total_participants";

async function publishedEvent(supabase: Client, eventId: string) {
  const { data, error } = await supabase.from("events").select(EVENT_FIELDS).eq("id", eventId).in("status", ["published", "completed", "cancelled"]).maybeSingle();
  if (error) throw error;
  if (!data) throw apiError(404, "Event not found");
  return data;
}

type EventRow = Awaited<ReturnType<typeof publishedEvent>>;

/** Entries are taken only while registration is really open; an announced ("expected") one is not open yet. */
const isOpen = (e: EventRow) =>
  acceptsRegistration({
    explicit: e.registration_status, opensOn: e.registration_opens_on, closed: e.registration_closed || e.status === "completed",
    cancelled: e.status === "cancelled", defaultOpen: true, openUntil: e.registration_open_until, date: e.event_date, today: kyivToday(),
  });

async function profileComplete(supabase: Client, userId: string) {
  const { data, error } = await supabase.from("profiles").select("full_name,birth_date,gender,city").eq("id", userId).maybeSingle();
  if (error) throw error;
  return Boolean(data?.full_name?.trim() && data.birth_date && data.gender && data.city?.trim());
}

const distanceName = (d: { name: string | null; distance_km: number }) => d.name?.trim() || `${Number(d.distance_km)} км`;

export async function getRegistrationOptions(supabase: Client, userId: string, eventId: string, site: string): Promise<RegistrationOptionsData> {
  const event = await publishedEvent(supabase, eventId);
  const [distances, counts, total, promo, athletes, regs, complete, lastConsent] = await Promise.all([
    supabase.from("distances").select("id,name,distance_km,price,max_participants,is_relay").eq("event_id", eventId).eq("is_active", true).order("distance_km"),
    supabase.rpc("get_event_distance_counts", { _event_id: eventId }),
    supabase.rpc("get_event_participants_count", { _event_id: eventId }),
    supabase.rpc("event_has_active_promo_codes", { _event_id: eventId }),
    supabase.from("athletes").select("id,full_name,is_self").eq("owner_id", userId).order("is_self", { ascending: false }).order("created_at"),
    supabase.from("registrations").select("athlete_id,distance_id").eq("event_id", eventId).eq("user_id", userId),
    profileComplete(supabase, userId),
    supabase.from("participant_consents").select("emergency_contact_name,emergency_contact_phone").eq("user_id", userId).order("signed_at", { ascending: false }).limit(1),
  ]);
  const failed = distances.error ?? counts.error ?? total.error ?? promo.error ?? athletes.error ?? regs.error ?? lastConsent.error;
  if (failed) throw failed;
  const taken = new Map((counts.data ?? []).map((c) => [c.distance_id, Number(c.cnt) || 0]));
  return {
    eventId: event.id,
    title: event.title,
    date: event.event_date,
    open: isOpen(event),
    eventFull: event.max_total_participants !== null && Number(total.data ?? 0) >= event.max_total_participants,
    profileComplete: complete,
    profileUrl: `${site}/profile`,
    eventUrl: `${site}/events/${event.slug ?? event.id}`,
    hasPromoCodes: Boolean(promo.data),
    distances: (distances.data ?? []).map((d) => ({
      id: d.id,
      name: distanceName(d),
      price: event.is_paid ? Number(d.price) : 0,
      spotsLeft: d.max_participants === null ? null : Math.max(d.max_participants - (taken.get(d.id) ?? 0), 0),
      siteOnly: d.is_relay,
    })),
    participants: (athletes.data ?? []).map((a) => ({
      id: a.id,
      name: a.full_name,
      isSelf: a.is_self,
      registeredDistanceIds: (regs.data ?? []).filter((r) => r.athlete_id === a.id).map((r) => r.distance_id),
    })),
    consent: {
      title: CONSENT_TITLE,
      intro: CONSENT_INTRO,
      clauses: CONSENT_CLAUSES,
      emergencyName: lastConsent.data?.[0]?.emergency_contact_name ?? "",
      emergencyPhone: lastConsent.data?.[0]?.emergency_contact_phone ?? "",
    },
  };
}

async function activeDistance(supabase: Client, eventId: string, distanceId: string) {
  const { data, error } = await supabase.from("distances").select("id,price,is_relay").eq("id", distanceId).eq("event_id", eventId).eq("is_active", true).maybeSingle();
  if (error) throw error;
  if (!data) throw apiError(404, "Distance not found");
  return data;
}

/** What a promo code would take off the distance's own price; the price is read here, never taken from the phone. */
export async function checkPromoCode(supabase: Client, eventId: string, distanceId: string, code: string) {
  const event = await publishedEvent(supabase, eventId);
  const distance = await activeDistance(supabase, eventId, distanceId);
  const base = event.is_paid ? Number(distance.price) : 0;
  const { data, error } = await supabase.rpc("validate_promo_code", { _code: code, _event_id: eventId, _distance_id: distanceId, _base_price: base });
  if (error) throw error;
  const row = data?.[0];
  if (!row || row.error_code || !row.promo_id) return { valid: false, discount: 0, finalPrice: base };
  return { valid: true, discount: Number(row.discount_amount), finalPrice: Number(row.final_price) };
}

/** Enters one of the caller's participants on a distance, as the site's event page does. */
export async function registerForEvent(supabase: Client, userId: string, input: RegisterInputData, signer: { ip: string | null; userAgent: string | null } = { ip: null, userAgent: null }) {
  // No entry, free or paid, is made before the participant's consent is signed.
  if (input.consent?.accepted !== true || !input.consent.emergencyName.trim() || !input.consent.emergencyPhone.trim()) throw apiError(409, "CONSENT_REQUIRED");
  const event = await publishedEvent(supabase, input.id);
  if (!isOpen(event)) throw apiError(409, "REGISTRATION_CLOSED");
  if (!(await profileComplete(supabase, userId))) throw apiError(409, "PROFILE_INCOMPLETE");
  const distance = await activeDistance(supabase, input.id, input.distanceId);
  if (distance.is_relay) throw apiError(400, "Relay teams are entered on the site");
  const [athlete, existing] = await Promise.all([
    supabase.from("athletes").select("id,full_name,birth_date,city").eq("id", input.participantId).eq("owner_id", userId).maybeSingle(),
    supabase.from("registrations").select("id").eq("user_id", userId).eq("athlete_id", input.participantId).eq("distance_id", input.distanceId).limit(1),
  ]);
  if (athlete.error ?? existing.error) throw athlete.error ?? existing.error;
  if (!athlete.data) throw apiError(404, "Participant not found");
  if (existing.data?.length) throw apiError(409, "ALREADY_REGISTERED");

  const paid = event.is_paid && Number(distance.price) > 0;
  const { data: reg, error } = await supabase
    .from("registrations")
    .insert({
      event_id: event.id,
      user_id: userId,
      distance_id: distance.id,
      athlete_id: input.participantId,
      // Decided here from the event's own price, never by the phone.
      payment_status: paid ? "pending" : "free",
      qr_code_data: JSON.stringify({ e: event.id, u: userId, a: input.participantId, d: distance.id, t: Date.now() }),
    })
    .select("id")
    .single();
  if (error) {
    if (error.message.includes("DISTANCE_FULL")) throw apiError(409, "DISTANCE_FULL");
    if (error.message.includes("EVENT_FULL")) throw apiError(409, "EVENT_FULL");
    throw error;
  }
  const { data: profile } = await supabase.from("profiles").select("email,phone").eq("id", userId).maybeSingle();
  const signed = await supabase.from("participant_consents").insert({
    registration_id: reg.id,
    user_id: userId,
    event_id: event.id,
    full_name: athlete.data.full_name,
    birth_date: athlete.data.birth_date,
    city: athlete.data.city,
    email: profile?.email ?? null,
    phone: profile?.phone ?? null,
    emergency_contact_name: input.consent.emergencyName.trim(),
    emergency_contact_phone: input.consent.emergencyPhone.trim(),
    event_title: event.title,
    event_date: event.event_date,
    event_location: event.location,
    signed_ip: signer.ip,
    signed_user_agent: signer.userAgent?.slice(0, 500) ?? null,
    consent_version: CONSENT_VERSION,
  });
  // The entry stands; a consent that failed to save can still be signed from My events on the site.
  if (signed.error) console.error("consent not saved for registration", reg.id, signed.error.message);
  let promoApplied = false;
  if (paid && input.promoCode) {
    const applied = await supabase.rpc("apply_promo_code", {
      _code: input.promoCode, _event_id: event.id, _distance_id: distance.id, _registration_id: reg.id, _base_price: Number(distance.price),
    });
    // A code that stopped being valid leaves the registration in place at the full price, as on the site.
    promoApplied = !applied.error;
  }
  // Read the durable status: a full promo discount is confirmed atomically with its redemption.
  const { data: saved, error: savedError } = await supabase.from("registrations").select("payment_status").eq("id", reg.id).eq("user_id", userId).single();
  if (savedError) throw savedError;
  return { registrationId: reg.id, needsPayment: saved.payment_status === "pending" || saved.payment_status === "failed", promoApplied };
}

/** The page where the caller pays for their own unpaid registration. */
export async function startPayment(supabase: Client, userId: string, registrationId: string, site: string) {
  const { data: reg, error } = await supabase.from("registrations").select("id,payment_status,events(payment_url)").eq("id", registrationId).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!reg) throw apiError(404, "Registration not found");
  if (reg.payment_status !== "pending" && reg.payment_status !== "failed") throw apiError(409, "ALREADY_PAID");
  const manual = reg.events?.payment_url?.trim();
  if (manual && /^https?:\/\//i.test(manual)) return { url: manual, manual: true };

  // The organizer's payment keys are read only after the caller is known to own the registration.
  const { createLiqPayCheckout, createWayForPayCheckout } = await import("@/lib/payment-create.server");
  const wfp = await createWayForPayCheckout({ userId, registrationId, originHeader: site, requestOrigin: site });
  if (wfp.checkout?.paymentUrl) return { url: wfp.checkout.paymentUrl, manual: false };
  if (wfp.error?.includes("не налаштував реквізити WayForPay")) {
    const liqpay = await createLiqPayCheckout({ userId, registrationId, clientOrigin: site });
    if (liqpay.checkout) {
      const query = new URLSearchParams({ data: liqpay.checkout.data, signature: liqpay.checkout.signature });
      return { url: `${liqpay.checkout.action}?${query.toString()}`, manual: false };
    }
    if (!liqpay.error?.includes("не налаштував реквізити LiqPay")) throw apiError(409, "PAYMENT_FAILED");
    throw apiError(409, "PAYMENT_UNAVAILABLE");
  }
  throw apiError(409, "PAYMENT_FAILED");
}
