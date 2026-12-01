// Shared filtering helpers for start listings (Starts page and category pages).
// Keeps distance buckets, city detection and month facets identical everywhere.
import { UA_CITY_COORDS, normalizeCityKey, prettyCity } from "@/lib/uaCities";
import type { EventCategory } from "@/lib/i18n";
import type { SportType } from "@/lib/parseStart";

export const DISTANCE_BUCKETS: { label: string; match: (d: number) => boolean }[] = [
  { label: "до 5 км", match: (d) => d > 0 && d <= 5 },
  { label: "10 км", match: (d) => d > 5 && d <= 12 },
  { label: "21 км", match: (d) => d > 12 && d <= 25 },
  { label: "42 км", match: (d) => d > 25 && d <= 45 },
  { label: "> 50 км", match: (d) => d > 45 },
];

// A category maps to the same sport type on telegram starts; "jumps" and "ski" have none yet.
export const categorySport = (cat: EventCategory): SportType | null =>
  cat === "jumps" || cat === "ski" ? null : (cat as SportType);

// "Харків, вул. Сумська, 36" → "Харків"
export const baseCity = (c: string | null | undefined) => (c ?? "").split(",")[0].trim();

const CITY_KEYS_BY_LENGTH = Object.keys(UA_CITY_COORDS).sort((a, b) => b.length - a.length);

// Free-text location ("м. Одеса, Порт") → a known city name, or null when none matches.
export const detectCity = (location: string | null | undefined): string | null => {
  if (!location) return null;
  const key = normalizeCityKey(location);
  if (!key) return null;
  // Earliest mention wins ("Вараш, Рівненська область" → Вараш, not Рівне); longer names win ties.
  let best: string | null = null;
  let bestAt = Infinity;
  for (const name of CITY_KEYS_BY_LENGTH) {
    if (name.length <= 3) continue;
    const at = key.indexOf(name);
    if (at >= 0 && at < bestAt) { best = name; bestAt = at; }
  }
  return best ? prettyCity(best) : null;
};

export const monthOf = (d: string | null | undefined) =>
  d ? parseInt(d.split("-")[1] ?? "0", 10) : 0;

export const availableYearMonths = (dates: (string | null | undefined)[], year = "all") =>
  Array.from(new Set(dates.filter((date): date is string => !!date).map((date) => date.slice(0, 7))))
    .filter((month) => year === "all" || month.startsWith(`${year}-`)).sort();

export const matchesYearMonth = (date: string | null | undefined, month: string) =>
  month === "all" || !!date?.startsWith(`${month}-`);

export const distanceLabel = (label: string, lang: string = "uk") =>
  lang === "en" ? label.replace("до ", "up to ").replace("км", "km") : label;

export const yearMonthLabel = (month: string, lang: string = "uk") => {
  const [year, number] = month.split("-").map(Number);
  const label = new Date(Date.UTC(year, number - 1, 1)).toLocaleDateString(lang === "en" ? "en-GB" : "uk-UA", {
    month: "long", year: "numeric", timeZone: "Europe/Kyiv",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const matchesDistance = (
  dists: (number | string)[] | null | undefined,
  bucket: { label: string; match: (d: number) => boolean } | null
) => !bucket || (dists ?? []).some((d) => bucket.match(Number(d)));
