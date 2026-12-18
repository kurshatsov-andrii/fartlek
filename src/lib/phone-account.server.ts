import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { RegistrationData } from "@/lib/api-schemas/account";
import type { StartSummaryData } from "@/lib/api-schemas/start";
import { imageDeliveryUrl } from "@/lib/image-delivery";
import { getStartDetail, listUpcomingStarts } from "@/lib/phone-starts.server";
import { ticketTeamName } from "@/lib/ticket-identity";

type Client = SupabaseClient<Database>;
type Source = StartSummaryData["source"];

const isSource = (value: string): value is Source => value === "event" || value === "start" || value === "calendar";

/** The site every link a person opens starts with; the request's own host serves a browser no page. */
export const siteOrigin = (request: Request) => (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(/\/$/, "");

/** The caller's saved starts as they are published now, soonest first; a start that is gone is left out. */
export async function listSavedStarts(supabase: Client, site: string): Promise<StartSummaryData[]> {
  const { data, error } = await supabase.from("saved_start_items").select("source,target_id").order("created_at", { ascending: false }).limit(500);
  if (error) throw error;
  const refs = (data ?? []).filter((r): r is { source: Source; target_id: string } => isSource(r.source));
  if (!refs.length) return [];
  const upcoming = new Map((await listUpcomingStarts(supabase)).map((s) => [`${s.source}:${s.id}`, s]));
  const resolved = await Promise.all(
    refs.map(async (ref): Promise<StartSummaryData | null> => {
      const known = upcoming.get(`${ref.source}:${ref.target_id}`);
      if (known) return known;
      // Finished starts and calendar records shown under their linked start are not in the upcoming list.
      const d = await getStartDetail(supabase, ref.source, ref.target_id, site);
      if (!d) return null;
      return {
        // The saved reference stays the identity, so removing it finds the same row.
        source: ref.source, id: ref.target_id, title: d.title, date: d.date, location: d.location, city: d.city, lat: d.lat, lng: d.lng,
        distances: d.distances, organizer: d.organizer, category: d.category, imageUrl: d.imageUrl,
      };
    }),
  );
  return resolved.filter((s): s is StartSummaryData => s !== null).sort((a, b) => a.date.localeCompare(b.date));
}

/** Saves a published start for the caller; saving it twice changes nothing. */
export async function saveStart(supabase: Client, userId: string, source: Source, id: string, site: string): Promise<boolean> {
  if (!(await getStartDetail(supabase, source, id, site))) return false;
  const { error } = await supabase
    .from("saved_start_items")
    .upsert({ user_id: userId, source, target_id: id }, { onConflict: "user_id,source,target_id", ignoreDuplicates: true });
  if (error) throw error;
  return true;
}

export async function removeSavedStart(supabase: Client, source: Source, id: string): Promise<void> {
  const { error } = await supabase.from("saved_start_items").delete().eq("source", source).eq("target_id", id);
  if (error) throw error;
}

export async function getAccount(supabase: Client, userId: string) {
  const { data, error } = await supabase.from("profiles").select("email,full_name").eq("id", userId).maybeSingle();
  if (error) throw error;
  return { email: data?.email ?? null, fullName: data?.full_name?.trim() || null };
}

/** The caller's registrations, newest start first, each with its ticket's QR text. */
export async function listRegistrations(supabase: Client, userId: string, site: string): Promise<RegistrationData[]> {
  const [regs, account] = await Promise.all([
    supabase
      .from("registrations")
      .select("id,event_id,bib_number,payment_status,team_name,events(title,event_date,event_time,location,image_url),distances(name,distance_km),athletes(full_name)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(500),
    getAccount(supabase, userId),
  ]);
  if (regs.error) throw regs.error;
  const storage = process.env["SUPABASE_URL"] ?? import.meta.env.VITE_SUPABASE_URL;
  const rows: RegistrationData[] = [];
  for (const r of regs.data ?? []) {
    const event = r.events;
    if (!event) continue;
    const participant = r.athletes?.full_name ?? account.fullName;
    const teamName = ticketTeamName(r);
    rows.push({
      id: r.id,
      eventId: r.event_id,
      title: event.title,
      date: event.event_date,
      time: event.event_time?.slice(0, 5) ?? null,
      location: event.location,
      distance: r.distances?.name?.trim() || (r.distances ? `${Number(r.distances.distance_km)} км` : ""),
      bibNumber: r.bib_number,
      status: r.payment_status,
      participant,
      teamName,
      imageUrl: event.image_url ? imageDeliveryUrl(event.image_url, 320, 78, storage) : null,
      // Field for field what the site's ticket encodes, so one scanner reads both.
      qrPayload: JSON.stringify({
        rid: r.id,
        bib: r.bib_number,
        event: event.title,
        date: event.event_date,
        time: event.event_time,
        location: event.location,
        distance_km: r.distances?.distance_km,
        distance_name: r.distances?.name,
        status: r.payment_status,
        name: participant,
        team_name: teamName,
        email: account.email,
      }),
      ticketUrl: `${site}/ticket/${r.id}`,
    });
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date));
}
