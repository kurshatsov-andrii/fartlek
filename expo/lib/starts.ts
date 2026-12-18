// Pure helpers for the starts calendar: dates, grouping, search and sport families.
export interface StartLike {
  source: string;
  id: string;
  title: string;
  date: string;
  location: string | null;
  city: string | null;
  distances: string;
  organizer: string | null;
  category: string | null;
}

const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
const MONTHS_OF = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
const WEEKDAYS = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
const WEEKDAYS_FULL = ["неділя", "понеділок", "вівторок", "середа", "четвер", "пʼятниця", "субота"];

const parts = (date: string) => {
  const [y = "0", m = "1", d = "1"] = date.split("-");
  return { year: Number(y), month: Number(m), day: Number(d) };
};
const utc = (date: string) => {
  const { year, month, day } = parts(date);
  return Date.UTC(year, month - 1, day);
};

export const startKey = (s: { source: string; id: string }) => `${s.source}:${s.id}`;
export const dayOf = (date: string) => String(parts(date).day);
export const weekdayOf = (date: string) => WEEKDAYS[new Date(utc(date)).getUTCDay()] ?? "";
export const monthTitle = (yearMonth: string) => {
  const { year, month } = parts(`${yearMonth}-01`);
  return `${MONTHS[month - 1] ?? ""} ${year}`;
};
export const longDate = (date: string) => {
  const { year, month, day } = parts(date);
  return `${day} ${MONTHS_OF[month - 1] ?? ""} ${year}, ${WEEKDAYS_FULL[new Date(utc(date)).getUTCDay()] ?? ""}`;
};

/** Today's date in Kyiv, where every start date is set. */
export function kyivToday(now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export const daysUntil = (date: string, today: string) => Math.round((utc(date) - utc(today)) / 86_400_000);

/** "сьогодні", "завтра" or "через 3 дні" for the coming week; nothing further out. */
export function soonLabel(date: string, today: string): string | null {
  const days = daysUntil(date, today);
  if (days < 0 || days > 7) return null;
  if (days === 0) return "сьогодні";
  if (days === 1) return "завтра";
  return `через ${days} ${days < 5 ? "дні" : "днів"}`;
}

export function startsCount(n: number): string {
  const tens = n % 100;
  const ones = n % 10;
  const word = tens >= 11 && tens <= 14 ? "стартів" : ones === 1 ? "старт" : ones >= 2 && ones <= 4 ? "старти" : "стартів";
  return `${n} ${word}`;
}

export const FAMILIES = [
  { id: "all", label: "Усі", categories: [] as string[] },
  { id: "run", label: "Біг", categories: ["run", "half_marathon", "marathon", "ultra", "cross", "online"] },
  { id: "trail", label: "Трейл", categories: ["trail"] },
  { id: "tri", label: "Тріатлон", categories: ["triathlon", "duathlon", "aquathlon", "swim", "cycling"] },
  { id: "ocr", label: "Перешкоди", categories: ["ocr"] },
  { id: "other", label: "Інше", categories: [] as string[] },
] as const;
export type FamilyId = (typeof FAMILIES)[number]["id"];

const KNOWN = new Set<string>(FAMILIES.flatMap((f) => f.categories));

export function inFamily(category: string | null, family: FamilyId): boolean {
  if (family === "all") return true;
  if (family === "other") return !category || !KNOWN.has(category);
  return FAMILIES.some((f) => f.id === family && (f.categories as readonly string[]).includes(category ?? ""));
}

const CATEGORY_LABELS: Record<string, string> = {
  run: "Забіг", half_marathon: "Півмарафон", marathon: "Марафон", ultra: "Ультрамарафон", trail: "Трейл",
  ocr: "Перегони з перешкодами", online: "Онлайн-забіг", swim: "Плавання", aquathlon: "Акватлон", duathlon: "Дуатлон",
  cycling: "Велоперегони", triathlon: "Тріатлон", jumps: "Стрибки", cross: "Крос", ski: "Лижі",
};
export const categoryLabel = (category: string | null) => (category ? CATEGORY_LABELS[category] ?? null : null);

const fold = (value: string) => value.toLocaleLowerCase("uk").replace(/[ʼ’`']/g, "'").trim();

/** Every word of the query must appear in the title, place or organizer. */
export function matchesSearch(start: StartLike, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = fold([start.title, start.location, start.city, start.organizer, start.distances].filter(Boolean).join(" "));
  return words.every((word) => text.includes(word));
}

export function groupByMonth<T extends StartLike>(starts: T[]): { title: string; key: string; data: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const start of starts) {
    const key = start.date.slice(0, 7);
    const list = groups.get(key);
    if (list) list.push(start);
    else groups.set(key, [start]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, data]) => ({ key, title: monthTitle(key), data }));
}

export function citiesOf<T extends StartLike & { lat: number | null; lng: number | null }>(starts: T[]) {
  const cities = new Map<string, { city: string; lat: number; lng: number; count: number }>();
  for (const s of starts) {
    if (!s.city || s.lat === null || s.lng === null) continue;
    const entry = cities.get(s.city);
    if (entry) entry.count += 1;
    else cities.set(s.city, { city: s.city, lat: s.lat, lng: s.lng, count: 1 });
  }
  return [...cities.values()].sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, "uk"));
}
