import type { StartContentLanguage } from "@/lib/start-translations";

const EN_REPLACEMENTS: Array<[RegExp, string]> = [
  [/км/g, "km"],
  [/(?<![а-яіїєґА-ЯЇІЄҐa-zA-Z0-9])м(?![а-яіїєґА-ЯЇІЄҐa-zA-Z0-9])/g, "m"],
  [/естафета/gi, "relay"],
  [/Соло/g, "Solo"],
  [/Плавання/g, "Swim"],
  [/вело(етап)?/g, "bike"],
  [/біг/g, "run"],
  [/перешкод/gi, "obstacles"],
];

/**
 * Renders distance labels written in Ukrainian ("10 км, естафета") in English.
 * Ukrainian text is returned unchanged, so the stored value never changes.
 */
export function localizeDistances(
  text: string | null | undefined,
  language: StartContentLanguage,
): string {
  if (!text) return "";
  if (language !== "en") return text;
  return EN_REPLACEMENTS.reduce(
    (out, [pattern, replacement]) => out.replace(pattern, replacement),
    text,
  );
}
