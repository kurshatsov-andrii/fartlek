import { detectCity } from "@/lib/start-filters";
import { translitCity } from "@/lib/translit-city";
import { UA_CITY_COORDS, normalizeCityKey, prettyCity } from "@/lib/uaCities";

export type CalendarScope = "ukraine" | "kharkiv" | "vinnytsia" | "uzhhorod" | "drohobych" | "lviv" | "varash" | "ivano-frankivsk" | "kyiv" | "zhytomyr" | "odesa" | "pustomyty" | "khust" | "kryvyi-rih" | "dnipro";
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
  { scope: "dnipro", uk: "Дніпро", ukGen: "Дніпра", en: "Dnipro" },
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

/** Organizer identity stays in the source language when the visible label changes. */
export const calendarOrganizerKey = (name: string | null | undefined) =>
  name ? normalizeText(name).toLocaleLowerCase("uk") : "";

export const calendarOrganizerOptions = (
  rows: Pick<CalendarRow, "organizer_name" | "event_date">[],
  year: string,
  lang: string,
): { value: string; label: string }[] => {
  const organizers = new Map<string, string>();
  for (const row of rows) {
    if (year !== "all" && !row.event_date.startsWith(year)) continue;
    const name = row.organizer_name?.trim();
    if (!name) continue;
    const key = calendarOrganizerKey(name);
    if (!organizers.has(key)) organizers.set(key, normalizeText(name));
  }
  return Array.from(organizers, ([value, name]) => ({
    value,
    label: lang === "en" && /[а-яіїєґ]/i.test(name) ? translitCity(name) : name,
  })).sort((a, b) => a.label.localeCompare(b.label, lang));
};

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

// A place name is made of letters, apostrophes, spaces and hyphens; anything else
// is a broken record, not a city.
const LOOKS_LIKE_PLACE = /^[A-Za-zА-Яа-яЁёЇїІіЄєҐґ'’\-.\s]{2,40}$/;

const isKnownCity = (value: string) => Boolean(UA_CITY_COORDS[normalizeCityKey(value)]);

// "під Києвом", "біля Львова" — an explicit phrase says which city the start belongs to.
// The city is capitalised, so an ordinary word in the same position is not mistaken for one.
const NEAR_CITY = /(?:^|[\s,(])(?:під|біля|коло)\s+([А-ЯЇІЄҐ][A-Яа-яЇїІіЄєҐґ']{2,})/iu;

// Ukrainian case forms drop and swap vowels ("Київ" → "Києвом", "Львів" → "Львова"),
// so a nearby city is recognised by its consonant skeleton instead of its spelling.
const CASE_ENDING = /(ами|ями|ах|ях|ові|еві|ою|ею|ом|ем|ам|ю|я|а|у|і|и|е|о)$/;
const skeleton = (value: string) =>
  value.toLowerCase().replace(CASE_ENDING, "")
    .replace(/[^a-zа-яєіїґ]/g, "")
    .replace(/[іїиыуоаеєяй]/g, "");

const CITY_SKELETONS = new Map<string, string>();
for (const name of Object.keys(UA_CITY_COORDS)) {
  const key = skeleton(name);
  if (key.length < 2) continue;
  const current = CITY_SKELETONS.get(key);
  if (!current || name.length > current.length) CITY_SKELETONS.set(key, name);
}

const nearCity = (text: string) => {
  const match = text.match(NEAR_CITY);
  const key = match ? skeleton(match[1] ?? "") : "";
  const city = key.length >= 2 ? CITY_SKELETONS.get(key) : undefined;
  return city ? prettyCity(city) : null;
};

/** Free-text calendar location → the settlement it names, or null when none is recognisable. */
export const calendarCity = (location: string | null | undefined): string | null => {
  if (!location) return null;
  const text = normalizeText(location);
  if (!text || NOT_A_CITY.test(text)) return null;

  // An explicitly named city wins: "старт під Києвом, Київ, Київська" is a start of Київ.
  const segments = text.split(",").map(cleanCity).filter(Boolean);
  const known = segments.find(isKnownCity);
  if (known) return known;

  // With no city named, "під Києвом" / "біля Львова" says which city the start belongs to.
  const near = nearCity(text);
  if (near) return near;

  // "Львівська обл. м. Пустомити" / "На околиці міста Суми" — the named town wins over the region.
  const named = text.match(/(?:^|[\s,(])(?:м\.\s*|місто\s+|міста\s+|міст\s+)([^\s,.(]{2,})/iu);
  const namedCity = named ? cleanCity(named[1] ?? "") : "";
  if (namedCity && LOOKS_LIKE_PLACE.test(namedCity)) return namedCity;

  const first = segments[0] ?? "";
  if (first && !NOT_A_CITY.test(first)) {
    const detected = detectCity(text);
    if (VENUE.test(first) && detected) return detected;
    return LOOKS_LIKE_PLACE.test(first) ? first : null;
  }
  return detectCity(text);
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
  })).sort((a, b) => a.label.localeCompare(b.label, lang));
};