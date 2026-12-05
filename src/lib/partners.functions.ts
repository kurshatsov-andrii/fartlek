import { createServerFn } from "@tanstack/react-start";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { partnerSaveSchema, readPartner, type PartnerSave } from "@/lib/partner-model";

function publicPartnersClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Не вдалося завантажити партнерів");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export async function assertPartnerAdmin(client: Pick<SupabaseClient<Database>, "rpc">, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Керувати партнерами може лише адміністратор");
}

export const listPublicPartners = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicPartnersClient().from("partners").select("id,slug,content,position").order("position").order("created_at");
  if (error) throw new Error("Не вдалося завантажити партнерів");
  return (data ?? []).map(readPartner);
});

export const listAdminPartners = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertPartnerAdmin(context.supabase, context.userId);
  const { data, error } = await context.supabase.from("partners").select("id,slug,content,position").order("position").order("created_at");
  if (error) throw new Error("Не вдалося завантажити партнерів");
  return (data ?? []).map(readPartner);
});

export const savePartner = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: PartnerSave) => partnerSaveSchema.parse(input))
  .handler(async ({ context, data }) => {
    await assertPartnerAdmin(context.supabase, context.userId);
    // Stable URLs preserve inbound links and existing SEO overrides on edits.
    if (data.id) {
      const { data: current, error } = await context.supabase.from("partners").select("slug").eq("id", data.id).single();
      if (error || !current) throw new Error("Партнера не знайдено");
      if (current.slug !== data.slug) throw new Error("Адресу наявного партнера змінювати не можна");
    }
    const payload = { slug: data.slug, content: data.content as NonNullable<Json>, position: data.position };
    const query = data.id
      ? context.supabase.from("partners").update(payload).eq("id", data.id)
      : context.supabase.from("partners").insert(payload);
    const { data: row, error } = await query.select("id,slug,content,position").single();
    if (error) throw new Error(error.code === "23505" ? "Ця адреса партнера вже зайнята" : "Не вдалося зберегти партнера");
    return readPartner(row);
  });