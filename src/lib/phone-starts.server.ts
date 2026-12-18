import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { StartDetailData, StartSummaryData } from "@/lib/api-schemas/start";
import { calendarCity, kyivToday } from "@/lib/calendar-discovery";
import { calendarLocation } from "@/lib/calendar-location";
import { imageDeliveryUrl } from "@/lib/image-delivery";
import { acceptsRegistration, canShowRegisterButton, deriveRegistrationState, type RegistrationInput } from "@/lib/registration-status";
import { duplicatesPlatformEvent } from "@/lib/starts-catalog";
import { findCityCoords } from "@/lib/uaCities";

type Client = SupabaseClient<Database>;

/** Reads published data as a visitor. The public operations use it, so a lapsed session on the phone still gets the calendar. */
export function publicClient(): Client {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY");
  return createClient<Database>(url, key, { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } });
}

const storageUrl = () => process.env["SUPABASE_URL"] ?? import.meta.env.VITE_SUPABASE_URL;
const image = (src: string | null | undefined, width: number) => (src ? imageDeliveryUrl(src, width, 78, storageUrl()) : null);

function place(location: string | null, region?: string | null) {
  const city = calendarCity(location);
  const coords = city ? findCityCoords(city, region) : null;
  return { location, city, lat: coords?.[0] ?? null, lng: coords?.[1] ?? null };
}

const kmList = (values: (number | string)[]) => values.map((km) => `${Number(km)} км`).join(", ");

/** Descriptions are stored as pasted posts: keep the words and line breaks, drop markup. */
export function plainText(value: string | null | undefined): string | null {
  if (!value) return null;
  const text = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\*\*|__/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text || null;
}

/** Upcoming platform events, calendar records and external starts as one list, each start once. */
export async function listUpcomingStarts(supabase: Client): Promise<StartSummaryData[]> {
  const today = kyivToday();
  const [events, calendar, starts] = await Promise.all([
    supabase.from("events").select("id,title,event_date,location,description,organizer_name,category,image_url,distances(distance_km,is_active)").eq("status", "published").gte("event_date", today).order("event_date").limit(1000),
    supabase.from("calendar_events").select("id,title,event_date,location,distances,organizer_name,category,notes,telegram_start_id").gte("event_date", today).order("event_date").limit(1000),
    supabase.from("telegram_starts").select("id,title,city,region,description,image_url,event_date,organizer_name,sport_types,distances_km").eq("status", "published").limit(1000),
  ]);
  const failed = events.error ?? calendar.error ?? starts.error;
  if (failed) throw failed;

  const linked = new Map((starts.data ?? []).map((s) => [s.id, s]));
  const rows = new Map<string, StartSummaryData>();
  const add = (row: StartSummaryData) => {
    const key = `${row.source}:${row.id}`;
    if (!rows.has(key)) rows.set(key, row);
  };

  for (const e of events.data ?? []) {
    add({
      source: "event", id: e.id, title: e.title, date: e.event_date,
      ...place(calendarLocation(e)),
      distances: kmList((e.distances ?? []).filter((d) => d.is_active !== false).map((d) => d.distance_km)),
      organizer: e.organizer_name, category: e.category, imageUrl: image(e.image_url, 320),
    });
  }
  for (const c of calendar.data ?? []) {
    const start = c.telegram_start_id ? linked.get(c.telegram_start_id) : undefined;
    add({
      source: start ? "start" : "calendar", id: start?.id ?? c.id, title: c.title, date: c.event_date,
      ...place(calendarLocation({ location: c.location, description: c.notes, ...start }), start?.region),
      distances: c.distances ?? "", organizer: c.organizer_name, category: c.category, imageUrl: image(start?.image_url, 320),
    });
  }
  const platform = (events.data ?? []).map((e) => ({ title: e.title, event_date: e.event_date }));
  for (const s of starts.data ?? []) {
    if (!s.event_date || s.event_date < today || duplicatesPlatformEvent(s, platform)) continue;
    add({
      source: "start", id: s.id, title: s.title, date: s.event_date,
      ...place(calendarLocation(s), s.region),
      distances: kmList(s.distances_km ?? []), organizer: s.organizer_name, category: s.sport_types?.[0] ?? null,
      imageUrl: image(s.image_url, 320),
    });
  }
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "uk"));
}

/** A platform event is entered in the app, so its button needs registration to be really open;
 *  an outside start only links to its organizer's page, where the listing rule applies. */
function registration(input: Omit<RegistrationInput, "today">, hasLink: boolean, inApp = false) {
  const full = { ...input, today: kyivToday() };
  return { registration: deriveRegistrationState(full), canRegister: hasLink && (inApp ? acceptsRegistration(full) : canShowRegisterButton(full)) };
}

const absolute = (site: string, url: string | null | undefined) =>
  !url ? null : url.startsWith("/") ? `${site}${url}` : /^https?:\/\//i.test(url) ? url : null;

/** One start with what its page on the site shows; null when it is not published. */
export async function getStartDetail(supabase: Client, source: "event" | "start" | "calendar", id: string, site: string): Promise<StartDetailData | null> {
  if (source === "event") {
    const { data: e, error } = await supabase.from("events")
      .select("id,slug,title,description,organizer_name,event_date,event_time,location,image_url,is_paid,category,status,registration_closed,registration_status,registration_opens_on,registration_open_until,distances(name,distance_km,price,is_active)")
      .eq("id", id).in("status", ["published", "completed", "cancelled"]).maybeSingle();
    if (error) throw error;
    if (!e) return null;
    const active = (e.distances ?? []).filter((d) => d.is_active !== false);
    const url = `${site}/events/${e.slug ?? e.id}`;
    return {
      source, id: e.id, title: e.title, date: e.event_date, ...place(calendarLocation(e)),
      distances: kmList(active.map((d) => d.distance_km)), organizer: e.organizer_name, category: e.category,
      imageUrl: image(e.image_url, 320), posterUrl: image(e.image_url, 1080), time: e.event_time?.slice(0, 5) ?? null,
      description: plainText(e.description), isPaid: e.is_paid,
      ...registration({ explicit: e.registration_status, opensOn: e.registration_opens_on, closed: e.registration_closed || e.status === "completed", cancelled: e.status === "cancelled", defaultOpen: true, openUntil: e.registration_open_until, date: e.event_date }, true, true),
      registrationOpensOn: e.registration_opens_on, registerUrl: url, siteUrl: url,
      options: active.map((d) => ({ name: d.name?.trim() || `${Number(d.distance_km)} км`, price: e.is_paid ? Number(d.price) : null })),
    };
  }
  if (source === "calendar") {
    const { data: c, error } = await supabase.from("calendar_events")
      .select("id,title,event_date,location,distances,organizer_name,category,url,notes,telegram_start_id,registration_status,registration_opens_on,registration_open_until")
      .eq("id", id).maybeSingle();
    if (error) throw error;
    if (!c) return null;
    if (c.telegram_start_id) {
      const linked = await getStartDetail(supabase, "start", c.telegram_start_id, site);
      if (linked) return linked;
    }
    const link = absolute(site, c.url);
    return {
      source, id: c.id, title: c.title, date: c.event_date, ...place(calendarLocation({ location: c.location, description: c.notes })),
      distances: c.distances ?? "", organizer: c.organizer_name, category: c.category, imageUrl: null, posterUrl: null, time: null,
      description: null, isPaid: null,
      ...registration({ explicit: c.registration_status, opensOn: c.registration_opens_on, openUntil: c.registration_open_until, date: c.event_date }, Boolean(link)),
      registrationOpensOn: c.registration_opens_on, registerUrl: link, siteUrl: c.url?.startsWith("/") ? link : null, options: [],
    };
  }
  const { data: s, error } = await supabase.from("telegram_starts")
    .select("id,slug,title,description,image_url,register_url,registration_status,registration_opens_on,registration_open_until,event_date,city,region,organizer_name,sport_types,distances_km,is_paid")
    .eq("id", id).eq("status", "published").maybeSingle();
  if (error) throw error;
  if (!s || !s.event_date) return null;
  const link = absolute(site, s.register_url);
  return {
    source: "start", id: s.id, title: s.title, date: s.event_date, ...place(calendarLocation(s), s.region),
    distances: kmList(s.distances_km ?? []), organizer: s.organizer_name, category: s.sport_types?.[0] ?? null,
    imageUrl: image(s.image_url, 320), posterUrl: image(s.image_url, 1080), time: null, description: plainText(s.description), isPaid: s.is_paid,
    ...registration({ explicit: s.registration_status, opensOn: s.registration_opens_on, openUntil: s.registration_open_until, date: s.event_date }, Boolean(link)),
    registrationOpensOn: s.registration_opens_on, registerUrl: link, siteUrl: `${site}/starts/${s.slug ?? s.id}`, options: [],
  };
}
