import type { Lang } from "@/lib/i18n";

export const SITE_URL = "https://fartlek.com.ua";
export const SEO_SEASON = "2027";
export const clampSeo = (value: string, limit: number) => value.length <= limit ? value : value.slice(0, limit - 1).trimEnd() + "…";

const discovery = {
  "/": {
    uk: { title: "Забіги України 2027 — реєстрація на старти | Фартлек", description: "Знайдіть забіги України 2027: марафони, півмарафони, трейли та онлайн-старти. Календар, мапа, дистанції й реєстрація на Фартлек." },
    en: { title: "Ukraine races 2027 — race registration | Fartlek", description: "Explore Ukraine races in 2027: marathons, half marathons, trails and virtual races. Calendar, map, distances and registration." },
  },
  "/calendar": {
    uk: { title: "Календар забігів України 2027 — пробіги | Фартлек", description: "Календар забігів і пробігів України 2027: дати, міста, дистанції та організатори. Знайдіть марафон, півмарафон або трейл і перейдіть до реєстрації." },
    en: { title: "Ukraine running calendar 2027 | Fartlek", description: "Ukraine race calendar 2027: dates, cities, distances and organizers. Find a marathon, half marathon or trail race and registration details." },
  },
  "/calendar/kharkiv": {
    uk: { title: "Календар забігів Харкова 2027 — старти | Фартлек", description: "Забіги Харкова 2027: календар стартів, дати, місця проведення та дистанції. Афіша сезону й опубліковані події на Фартлек." },
    en: { title: "Kharkiv running calendar 2027 | Fartlek", description: "Kharkiv races 2027: dates, venues and distances. View the season poster and published events on Fartlek." },
  },
  "/calendar/vinnytsia": {
    uk: { title: "Календар забігів Вінниці 2027 — VINNYTSIA RUN | Фартлек", description: "Забіги Вінниці 2027: VINNYTSIA RUN 23 травня та 5 вересня. Календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Vinnytsia running calendar 2027 — VINNYTSIA RUN | Fartlek", description: "Vinnytsia races 2027: VINNYTSIA RUN on May 23 and September 5. Race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/uzhhorod": {
    uk: { title: "Календар забігів Ужгорода 2027 — старти | Фартлек", description: "Забіги Ужгорода 2027: Krayna Uzhhorod Marathon 9 травня. Календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Uzhhorod running calendar 2027 | Fartlek", description: "Uzhhorod races 2027: Krayna Uzhhorod Marathon on May 9. Race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/drohobych": {
    uk: { title: "Календар забігів Дрогобича 2027 — старти | Фартлек", description: "Забіги Дрогобича 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Drohobych running calendar 2027 | Fartlek", description: "Drohobych races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/lviv": {
    uk: { title: "Календар забігів Львова 2027 — старти | Фартлек", description: "Забіги Львова 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Lviv running calendar 2027 | Fartlek", description: "Lviv races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/varash": {
    uk: { title: "Календар забігів Вараша 2027 — старти | Фартлек", description: "Забіги Вараша 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Varash running calendar 2027 | Fartlek", description: "Varash races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/ivano-frankivsk": {
    uk: { title: "Календар забігів Івано-Франківська 2027 — старти | Фартлек", description: "Забіги Івано-Франківська 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Ivano-Frankivsk running calendar 2027 | Fartlek", description: "Ivano-Frankivsk races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/kyiv": {
    uk: { title: "Календар забігів Києва 2027 — старти | Фартлек", description: "Забіги Києва 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Kyiv running calendar 2027 | Fartlek", description: "Kyiv races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/zhytomyr": {
    uk: { title: "Календар забігів Житомира 2027 — старти | Фартлек", description: "Забіги Житомира 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Zhytomyr running calendar 2027 | Fartlek", description: "Zhytomyr races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/odesa": {
    uk: { title: "Календар забігів Одеси 2027 — старти | Фартлек", description: "Забіги Одеси 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Odesa running calendar 2027 | Fartlek", description: "Odesa races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/pustomyty": {
    uk: { title: "Календар забігів Пустомит 2027 — старти | Фартлек", description: "Забіги Пустомит 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Pustomyty running calendar 2027 | Fartlek", description: "Pustomyty races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/khust": {
    uk: { title: "Календар забігів Хуста 2027 — старти | Фартлек", description: "Забіги Хуста 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Khust running calendar 2027 | Fartlek", description: "Khust races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/kryvyi-rih": {
    uk: { title: "Календар забігів Кривого Рогу 2027 — старти | Фартлек", description: "Забіги Кривого Рогу 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Kryvyi Rih running calendar 2027 | Fartlek", description: "Kryvyi Rih races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/calendar/dnipro": {
    uk: { title: "Календар забігів Дніпра 2027 — старти | Фартлек", description: "Забіги Дніпра 2027: календар стартів, дати, місця проведення й опубліковані дистанції на Фартлек." },
    en: { title: "Dnipro running calendar 2027 | Fartlek", description: "Dnipro races 2027: race calendar, dates, venues and published distances on Fartlek." },
  },
  "/starts": {
    uk: { title: "Забіги та спортивні старти України 2027 | Фартлек", description: "Анонси забігів і спортивних стартів України 2027. Дати, міста, дистанції, організатори та посилання на реєстрацію. Знайдіть свій наступний старт." },
    en: { title: "Ukraine races and sports events 2027 | Fartlek", description: "Ukraine race announcements for 2027: dates, cities, distances, organizers and registration links. Find your next race." },
  },
  "/map": {
    uk: { title: "Забіги України 2027 на мапі — міста й дати | Фартлек", description: "Мапа забігів України 2027: марафони, півмарафони та трейли за містами. Знайдіть місце проведення, дату й посилання на реєстрацію." },
    en: { title: "Ukraine race map 2027 — cities and dates | Fartlek", description: "Explore Ukraine races in 2027 on a map: marathons, half marathons and trails by city, with dates and registration details." },
  },
};
export type DiscoveryPath = keyof typeof discovery;
export const discoverySeo = (path: DiscoveryPath, lang: Lang = "uk") => discovery[path][lang];