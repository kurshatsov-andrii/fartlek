import { z } from "zod";

export const articleSourceSchema = z.object({
  title: z.string().trim().min(1).max(500),
  excerpt: z.string().max(10000),
  content: z.string().max(100000),
  location: z.string().max(500),
  youtube_title: z.string().max(500),
  youtube_title_2: z.string().max(500),
});
export type ArticleSource = z.infer<typeof articleSourceSchema>;
export type ArticleTranslation = { [K in keyof ArticleSource as `${K}_en`]: string };

const fields = ["title", "excerpt", "content", "location", "youtube_title", "youtube_title_2"] as const;
export function articleSource(article: Partial<Record<keyof ArticleSource, string | null>>): ArticleSource {
  return {
    title: article.title?.trim() || "",
    excerpt: article.excerpt || "", content: article.content || "", location: article.location || "",
    youtube_title: article.youtube_title || "", youtube_title_2: article.youtube_title_2 || "",
  };
}

export function needsArticleTranslation(source: ArticleSource, previous?: ArticleSource, translation?: Partial<Record<keyof ArticleTranslation, string | null>>): boolean {
  return !previous || fields.some((field) => source[field] !== previous[field] || (source[field].trim() !== "" && !translation?.[`${field}_en`]?.trim()));
}

export const articleTranslationSchema = z.object({
  title_en: z.string().trim().min(1).max(1000), excerpt_en: z.string().max(20000),
  content_en: z.string().max(200000), location_en: z.string().max(1000),
  youtube_title_en: z.string().max(1000), youtube_title_2_en: z.string().max(1000),
});

export const articleTranslationJsonSchema = {
  type: "object", additionalProperties: false,
  required: fields.map((field) => `${field}_en`),
  properties: Object.fromEntries(fields.map((field) => [`${field}_en`, { type: "string" }])),
};