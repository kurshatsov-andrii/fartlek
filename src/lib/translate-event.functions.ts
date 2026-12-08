import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const sourceSchema = z.object({
  title: z.string().max(300),
  description: z.string().max(30000),
  location: z.string().max(500),
});

const outSchema = z.object({
  title_en: z.string(),
  description_en: z.string(),
  location_en: z.string(),
});

const jsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title_en", "description_en", "location_en"],
  properties: {
    title_en: { type: "string" },
    description_en: { type: "string" },
    location_en: { type: "string" },
  },
} as const;

/** Translates event fields to English for admins and organizers. */
export const translateEventToEnglish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => sourceSchema.parse(input))
  .handler(async ({ data, context }) => {
    const [admin, organizer] = await Promise.all([
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "organizer" }),
    ]);
    if (!admin.data && !organizer.data) throw new Error("Перекладати події можуть лише організатори.");

    const gateway = await import("@lovable.dev/ai-gateway");
    try {
      const response = await gateway.generateResponse({
        model: "openai/gpt-6-astra",
        instructions: [
          "Translate Ukrainian race event fields into natural British English.",
          "Preserve every URL, number, date, time, distance, emoji, markdown and paragraph break exactly.",
          "Do not invent or remove facts. Preserve brand, personal and team names; use established English spellings for places.",
          "Return an empty string for an empty source field.",
        ].join(" "),
        input: [{ role: "user", content: JSON.stringify(data) }],
        text: { format: { type: "json_schema", name: "english_event_translation", schema: jsonSchema, strict: true } },
      });
      const outputText = response.output.flatMap((item) =>
        item.type === "message" ? item.content.map((p) => (p.type === "output_text" ? p.text : "")) : [],
      ).join("");
      if (!outputText) throw new Error("Empty translation response");
      return outSchema.parse(JSON.parse(outputText));
    } catch (error) {
      console.error("Event translation error", error);
      throw new Error("Не вдалося автоматично перекласти подію.");
    }
  });
