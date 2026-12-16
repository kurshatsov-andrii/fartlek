import { createServerFn } from "@tanstack/react-start";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { goSaveSchema, readGoPage, type GoSave } from "@/lib/go-page-model";

const COLUMNS = "id,slug,content,position";

function publicGoClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Не вдалося завантажити сторінки ГО");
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

export async function assertGoAdmin(client: Pick<SupabaseClient<Database>, "rpc">, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Редагувати сторінки ГО може лише адміністратор");
}

export const listPublicGoPages = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicGoClient().from("go_pages").select(COLUMNS).order("position").limit(50);
  if (error) throw new Error("Не вдалося завантажити сторінки ГО");
  return (data ?? []).map(readGoPage);
});

export const listAdminGoPages = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertGoAdmin(context.supabase, context.userId);
  const { data, error } = await context.supabase.from("go_pages").select(COLUMNS).order("position").limit(50);
  if (error) throw new Error("Не вдалося завантажити сторінки ГО");
  return (data ?? []).map(readGoPage);
});

export const saveGoPage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: GoSave) => goSaveSchema.parse(input))
  .handler(async ({ context, data }) => {
    await assertGoAdmin(context.supabase, context.userId);
    const { data: row, error } = await context.supabase.from("go_pages")
      .update({ content: data.content as NonNullable<Json> }).eq("id", data.id).select(COLUMNS).single();
    if (error || !row) throw new Error("Не вдалося зберегти сторінку");
    return readGoPage(row);
  });
