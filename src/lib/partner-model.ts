import { z } from "zod";

const localized = z.object({ uk: z.string(), en: z.string() });
const requiredLocalized = localized.extend({ uk: z.string().trim().min(1, "Заповніть українську назву") });
const webUrl = z.string().trim().url("Вкажіть правильне посилання").refine((value) => /^https?:\/\//i.test(value), "Посилання має починатися з https:// або http://");
export const partnerContentSchema = z.object({
  name: requiredLocalized,
  tagline: localized,
  short: localized,
  about: z.array(localized),
  brands: z.array(localized).optional(),
  brandsAfter: z.number().int().min(0).optional(),
  logo: z.string().trim().min(1, "Додайте логотип").refine((value) => value.startsWith("/__l5e/assets-v1/") || /^https?:\/\//i.test(value), "Вкажіть правильне посилання на логотип"),
  url: webUrl,
  promo: localized.optional(),
});
export const partnerSaveSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Адреса: латинські літери, цифри та дефіси"),
  position: z.number().int().min(0),
  content: partnerContentSchema,
});
export type PartnerContent = z.infer<typeof partnerContentSchema>;
export type PartnerSave = z.infer<typeof partnerSaveSchema>;
export type Partner = PartnerContent & { slug: string };
export type PartnerRecord = Partner & { id: string; position: number };
export function readPartner(row: { id: string; slug: string; content: unknown; position: number }): PartnerRecord {
  return { ...partnerContentSchema.parse(row.content), id: row.id, slug: row.slug, position: row.position };
}
export function partnerText(value: { uk: string; en: string }, lang: "uk" | "en") {
  return value[lang].trim() || value.uk;
}
export function emptyPartner(position: number): PartnerSave {
  return { slug: "", position, content: { name: { uk: "", en: "" }, tagline: { uk: "", en: "" }, short: { uk: "", en: "" }, about: [{ uk: "", en: "" }], logo: "", url: "" } };
}