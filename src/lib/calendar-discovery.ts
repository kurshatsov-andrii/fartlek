import { detectCity } from "@/lib/start-filters";
import { translitCity } from "@/lib/translit-city";
import { UA_CITY_COORDS, normalizeCityKey } from "@/lib/uaCities";

export type CalendarScope = "ukraine" | "kharkiv" | "vinnytsia" | "uzhhorod" | "drohobych" | "lviv" | "varash" | "ivano-frankivsk" | "kyiv" | "zhytomyr" | "odesa" | "pustomyty" | "khust" | "kryvyi-rih";
export const CITY_CALENDARS: { scope: Exclude<CalendarScope, "ukraine">; uk: string; ukGen: string; en: string }[] = [
  { scope: "kharkiv", uk: "Харків", ukGen: "Харкова", en: "Kharkiv" },
  { scope: "kyiv", uk: "Київ", ukGen: "Києва", en: "Kyiv" },
  { scope: "vinnytsia", uk: "Вінниця", ukGen: "Вінниці", en: "Vinnytsia" },
  { scope: "uzhhorod", uk: "Ужгород", ukGen: "Ужгорода", en: "Uzhhorod" },
  { scope: "drohobych", uk: "Дрогобич", ukGen: "Дрогобича", en: "Drohobych" },
  { scope: "lviv", uk: "Львів", ukGen: "Львова", en: "Lviv" },
  { scope: "varash", uk: "Вараш", ukGen: "Вараша", en: "Varash" },
  { scope: "ivano-frankivsk", uk: "Івано-Франківськ", ukGen: "Івано-Франківська", en: "Ivano-Frankivsk" },
  { scope: "zhytomyr", uk: "Житомир", ukGen: "Житомира", en: "Zhytomyr" },
  { scope: "odesa", uk: "Одеса", ukGen: "Одеси", en: "Odesa" },
  { scope: "pustomyty", uk: "Пустомити", ukGen: "Пустомит", en: "Pustomyty" },
  { scope: "khust", uk: "Хуст", ukGen: "Хуста", en: "Khust" },
  { scope: "kryvyi-rih", uk: "Кривий Ріг", ukGen: "Кривого Рогу", en: "Kryvyi Rih" },
];
export interface CalendarRow {
  id: string; source: "platform" | "calendar"; title: string; title_en?: string | null; location_en?: string | null; event_date: string;
  location: string | null; distances: string; organizer_name: string | null;
  category: string | null; url: string | null; notes?: string | null; created_by?: string | null;
  registration_status?: string | null; registration_opens_on?: string | null; registration_open_until?: string | null; info_source_url?: string | null; info_checked_on?: string | null;
}
export const matchesCalendarScope = (location: string | null, scope: CalendarScope, notes?: string | null) => {
  if (scope === "ukraine") return true;
  if (scope === "kharkiv") return detectCity(location) === "Харків" ||
    Boolean(notes?.startsWith('Джерело: афіша «Календар стартів Харкова 2027»'));
  return detectCity(location) === CITY_CALENDARS.find((c) => c.scope === scope)!.uk;
};
export const calendarDistance = (distance: string | null | undefined, locale: string) =>
  distance?.trim() || (locale === "uk" ? "Не зазначено" : "Not specified");
// Month filter options: newest season first, and inside a season from January.
export const sortCalendarMonths = (months: Iterable<string>) =>
  Array.from(new Set(months)).sort((a, b) =>
    a.slice(0, 4) === b.slice(0, 4) ? a.localeCompare(b) : b.slice(0, 4).localeCompare(a.slice(0, 4))
  );
export const calendarDate = (iso: string, locale: string, monthOnly = false) =>
  new Date(`${iso.slice(0, monthOnly ? 7 : 10)}${monthOnly ? "-01" : ""}T12:00:00Z`).toLocaleDateString(locale, {
    timeZone: "Europe/Kyiv", month: "long", year: "numeric", ...(monthOnly ? {} : { day: "2-digit", weekday: "short" }),
  });
export const kyivToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

// --- City facet -------------------------------------------------------------
// Calendar locations are free text ("Львівська обл. м. Пустомити 'Озерний край'",
// "с. Пилипець, Міжгірський р-н"), so the city list is derived from the records
// themselves instead of a fixed catalogue.

const APOSTROPHE = /[\u2018\u2019\u201b\u02bc]/g;
const QUOTES = /[\u201c\u201d\u00ab\u00bb]/g;

// Phrases that name a venue rather than a settlement ("стадіон «Динамо»").
const VENUE = /(стадіон|парк|вул|вулиц|пляж|площ|урочищ|комплекс|бульвар|околиц|арена|траса|ліс|озер|база|готель)/i;
// Free-text values that are not a place at all.
const NOT_A_CITY = /^(по всій|всій україні|україна та весь світ|весь світ|онлайн|дистанційно)/i;

const normalizeText = (value: string) =>
  value.replace(APOSTROPHE, "'").replace(QUOTES, '"').replace(/\s+/g, " ").trim();

const cleanCity = (value: string) => normalizeText(value)
  .replace(/^(?:с\.?|смт\.?|село|місто|м\.)\s+/i, "")
  .replace(/\s+(?:область|обл\.?|р-н|район)$/i, "")
  .replace(/[;,.]+$/, "")
  .trim();

// Settlements that sit next to a bigger city: their starts belong to that city's list.
// Keyed by the normalised settlement name, so "Вишгород" and "вишгород" match alike.
const CITY_SATELLITES: Record<string, string> = {
  "вишгород": "Київ",
  "бровари": "Київ",
  "ірпінь": "Київ",
  "буча": "Київ",
  "обухів": "Київ",
  "васильків": "Київ",
  "бориспіль": "Київ",
  "боярка": "Київ",
  "витачів": "Київ",
  "козин": "Київ",
  "чабани": "Київ",
  "гатне": "Київ",
  "софіївська борщагівка": "Київ",
  "нові петрівці": "Київ",
  "крюковщина": "Київ",
  "білогородка": "Київ",
  "юрівка": "Київ",
  "велика димерка": "Київ",
  "глевача": "Київ",
  "мрин": "Київ",
  "грибовичі": "Київ",
  "вита-поштова": "Київ",
  "вита-почтова": "Київ",
  "хотів": "Київ",
};

const withSatellite = (city: string) => CITY_SATELLITES[normalizeCityKey(city)] ?? city;

// A place name is made of letters, apostrophes, spaces and hyphens; anything else
// is a broken record, not a city.
const LOOKS_LIKE_PLACE = /^[A-Za-zА-Яа-яЁёЇїІіЄєҐґ'’\-.\s]{2,40}$/;

const isKnownCity = (value: string) => Boolean(UA_CITY_COORDS[normalizeCityKey(value)]);

/** Free-text calendar location → the settlement it names, or null when none is recognisable. */
export const calendarCity = (location: string | null | undefined): string | null => {
  if (!location) return null;
  const text = normalizeText(location);
  if (!text || NOT_A_CITY.test(text)) return null;

  // The first phrase that names a settlement we know wins, so a stray word in front of
  // it cannot become a city: "старт під Києвом, Київ, Київська" → Київ.
  const segments = text.split(",").map(cleanCity).filter(Boolean);
  const known = segments.find(isKnownCity);
  if (known) return withSatellite(known);

  // "Львівська обл. м. Пустомити" / "На околиці міста Суми" — the named town wins over the region.
  const named = text.match(/(?:^|[\s,(])(?:м\.\s*|місто\s+|міста\s+|міст\s+)([^\s,.(]{2,})/iu);
  const namedCity = named ? cleanCity(named[1] ?? "") : "";
  if (namedCity && LOOKS_LIKE_PLACE.test(namedCity)) return withSatellite(namedCity);

  const first = segments[0] ?? "";
  if (first && !NOT_A_CITY.test(first)) {
    const detected = detectCity(text);
    if (VENUE.test(first) && detected) return withSatellite(detected);
    return LOOKS_LIKE_PLACE.test(first) ? withSatellite(first) : null;
  }
  const detected = detectCity(text);
  return detected ? withSatellite(detected) : null;
};

/** Stable key for a city name: same settlement, any apostrophe or letter case. */
export const calendarCityKey = (city: string | null | undefined) =>
  city ? normalizeText(city).toLocaleLowerCase("uk") : "";

/** City filter options built from the calendar records themselves, most frequent first. */
export const calendarCityOptions = (
  rows: { city: string | null }[],
  lang: string,
): { value: string; label: string; count: number }[] => {
  const counts = new Map<string, { name: string; count: number }>();
  rows.forEach((r) => {
    const key = calendarCityKey(r.city);
    if (!key) return;
    const current = counts.get(key);
    if (current) current.count += 1;
    else counts.set(key, { name: r.city!, count: 1 });
  });
  return Array.from(counts, ([value, { name, count }]) => ({
    value,
    label: lang === "en" ? translitCity(name) : name,
    count,
  })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, lang));
};