import { z } from "zod";

/** Fixed set of NGO section pages; "main" is the /go landing page. */
export const GO_MAIN_SLUG = "main";
const localized = z.object({ uk: z.string().max(60000), en: z.string().max(60000) });
export const goContentSchema = z.object({
  nav: localized,
  title: localized.extend({ uk: z.string().trim().min(1, "Заповніть український заголовок").max(300) }),
  lead: localized,
  body: localized,
});
export const goSaveSchema = z.object({ id: z.string().uuid(), content: goContentSchema });
export type GoContent = z.infer<typeof goContentSchema>;
export type GoSave = z.infer<typeof goSaveSchema>;
export type GoPage = GoContent & { id: string; slug: string; position: number };
export type GoLang = "uk" | "en";
export const GO_FIELDS = ["nav", "title", "lead", "body"] as const;

export function readGoPage(row: { id: string; slug: string; content: unknown; position: number }): GoPage {
  return { ...goContentSchema.parse(row.content), id: row.id, slug: row.slug, position: row.position };
}
export function goText(value: { uk: string; en: string }, lang: GoLang) {
  return value[lang].trim() || value.uk;
}
export function goPath(slug: string) {
  return slug === GO_MAIN_SLUG ? "/go" : `/go/${slug}`;
}

/** An English field is translated when it is empty, or when its Ukrainian source changed and the English was left untouched. */
export function goFieldsToTranslate(current: GoContent, saved: GoContent) {
  return GO_FIELDS.filter((field) => {
    const uk = current[field].uk.trim();
    if (!uk) return false;
    if (!current[field].en.trim()) return true;
    return current[field].uk !== saved[field].uk && current[field].en === saved[field].en;
  });
}

export type GoBlock =
  | { type: "h2" | "h3" | "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "hr" };

/** Plain-text page format: "## " / "### " headings, "- " and "1. " lists, "---" divider, blank line between paragraphs. */
export function parseGoBody(text: string): GoBlock[] {
  const blocks: GoBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => { if (paragraph.length) { blocks.push({ type: "p", text: paragraph.join("\n") }); paragraph = []; } };
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];
    const bullet = /^[-•*]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (!line) flush();
    else if (/^-{3,}$/.test(line)) { flush(); blocks.push({ type: "hr" }); }
    else if (line.startsWith("### ")) { flush(); blocks.push({ type: "h3", text: line.slice(4).trim() }); }
    else if (line.startsWith("## ")) { flush(); blocks.push({ type: "h2", text: line.slice(3).trim() }); }
    else if (bullet || numbered) {
      const type = bullet ? "ul" : "ol";
      const item = (bullet ?? numbered)?.[1] ?? "";
      if (!paragraph.length && last && last.type === type) last.items.push(item);
      else { flush(); blocks.push({ type, items: [item] }); }
    } else paragraph.push(line);
  }
  flush();
  return blocks;
}

/** First plain paragraph, without formatting marks, for page descriptions. */
export function goPlainIntro(text: string) {
  const first = parseGoBody(text).find((block) => block.type === "p");
  return first && first.type === "p" ? first.text.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim() : "";
}
