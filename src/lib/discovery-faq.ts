/**
 * Questions and answers shown under the calendar and the category pages.
 *
 * Answers are plain data (text and internal links) so both languages and every
 * page render them the same way as visible HTML, without QAPage markup.
 */
import type { EventCategory } from "@/lib/i18n";

export type FaqPart = string | { text: string; to: string };
export interface FaqItem { q: string; a: FaqPart[] }
type Lang = "uk" | "en";

export const SEASON_YEAR = "2027";

const link = (text: string, to: string): FaqPart => ({ text, to });

export interface SeasonSummary { total: number; next: { title: string; date: string; location: string | null }[] }

/** Counts the season's published starts and picks the nearest ones that have not started yet. */
export function seasonSummary(
  rows: { title: string; event_date: string; location: string | null }[],
  today: string,
  year: string = SEASON_YEAR,
  limit = 3,
): SeasonSummary {
  const season = rows.filter((r) => r.event_date.startsWith(year));
  const next = season
    .filter((r) => r.event_date >= today)
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
    .slice(0, limit)
    .map((r) => ({ title: r.title, date: r.event_date, location: r.location }));
  return { total: season.length, next };
}

function seasonAnswer(s: SeasonSummary, lang: Lang, fmt: (iso: string) => string, where: { uk: string; en: string }): FaqPart[] {
  if (s.total === 0) {
    return [lang === "uk"
      ? `На ${SEASON_YEAR} рік у календарі забігів ${where.uk} стартів ще не опубліковано. Календар поповнюється, щойно організатори оголошують дати, тож загляньте сюди пізніше.`
      : `No ${SEASON_YEAR} races ${where.en} have been published in the calendar yet. It is updated as organizers announce dates, so check back later.`];
  }
  const list = s.next.map((n) => `${n.title} — ${fmt(n.date)}${n.location ? `, ${n.location.split(",")[0]!.trim()}` : ""}`).join("; ");
  if (lang === "uk") {
    return [
      `Зараз у календарі забігів ${where.uk} на ${SEASON_YEAR} рік опубліковано стартів: ${s.total}.`,
      list ? ` Найближчі: ${list}.` : "",
      " Повний перелік із датами, місцями й дистанціями — у таблиці вище. Календар поповнюється, а дати можуть змінюватися, тому перед реєстрацією звіряйте їх на сторінці старту та в організатора.",
    ];
  }
  return [
    `The calendar currently lists ${s.total} ${SEASON_YEAR} race${s.total === 1 ? "" : "s"} ${where.en}.`,
    list ? ` Coming up next: ${list}.` : "",
    " The full list with dates, venues and distances is in the table above. The calendar keeps growing and dates may change, so check the race page and the organizer before registering.",
  ];
}

export function calendarFaq(opts: {
  lang: Lang;
  summary: SeasonSummary;
  fmtDate: (iso: string) => string;
  city?: { scope: string; ukGen: string; en: string };
  cities: { scope: string; uk: string; en: string }[];
}): FaqItem[] {
  const { lang, summary, fmtDate, city, cities } = opts;
  const uk = lang === "uk";
  const cityLinks: FaqPart[] = cities
    .filter((c) => c.scope !== city?.scope)
    .flatMap((c, i) => [i ? ", " : "", link(uk ? c.uk : c.en, `/calendar/${c.scope}`)]);
  const register: FaqItem = uk
    ? { q: "Як зареєструватися на забіг із календаря?", a: ["Натисніть «Деталі» біля потрібного старту. Якщо реєстрація відкрита на Фартлек, увійдіть у свій акаунт, виберіть дистанцію й заповніть дані. Якщо старт проводить інший організатор, на сторінці буде посилання на його сайт або форму реєстрації."] }
    : { q: "How do I register for a race from the calendar?", a: ["Click “Details” next to the race. If registration is open on Fartlek, sign in, choose a distance and fill in your details. If another organizer runs the race, its page links to their website or registration form."] };

  if (city) {
    return uk ? [
      { q: `Де знайти календар забігів ${city.ukGen}?`, a: [`На цій сторінці зібрані опубліковані забіги та пробіги ${city.ukGen}: дати, місця проведення, дистанції й організатори. Старти можна відібрати за роком, місяцем, категорією та організатором.`] },
      { q: `Які забіги ${city.ukGen} заплановані на ${SEASON_YEAR} рік?`, a: seasonAnswer(summary, lang, fmtDate, { uk: city.ukGen, en: `in ${city.en}` }) },
      register,
      { q: "Де подивитися забіги в інших містах України?", a: ["Усі старти зібрані в ", link("календарі забігів України", "/calendar"), ". Окремі міські календарі: ", ...cityLinks, ". Старти також можна знайти на ", link("мапі", "/map"), "."] },
    ] : [
      { q: `Where can I find the ${city.en} race calendar?`, a: [`This page lists the published races in ${city.en}: dates, venues, distances and organizers. You can filter them by year, month, category and organizer.`] },
      { q: `Which races are planned in ${city.en} in ${SEASON_YEAR}?`, a: seasonAnswer(summary, lang, fmtDate, { uk: city.ukGen, en: `in ${city.en}` }) },
      register,
      { q: "Where can I see races in other Ukrainian cities?", a: ["All races are in the ", link("Ukraine race calendar", "/calendar"), ". City calendars: ", ...cityLinks, ". You can also find races on the ", link("map", "/map"), "."] },
    ];
  }

  return uk ? [
    { q: "Де знайти календар забігів України?", a: ["Календар забігів України — на цій сторінці Фартлек. У ньому зібрані опубліковані забіги, пробіги, марафони, напівмарафони, трейли та інші спортивні старти з датами, місцями проведення, дистанціями й організаторами. Старти можна відібрати за роком, місяцем, містом, категорією та організатором."] },
    { q: `Які старти будуть у ${SEASON_YEAR} році?`, a: seasonAnswer(summary, lang, fmtDate, { uk: "України", en: "in Ukraine" }) },
    { q: "Як знайти забіг у своєму місті?", a: ["Виберіть місто у фільтрі над таблицею або відкрийте міський календар: ", ...cityLinks, ". Місця проведення також показані на ", link("мапі стартів", "/map"), "."] },
    { q: "Де знайти марафони, напівмарафони, трейли та триатлони?", a: ["Виберіть категорію у фільтрі календаря або відкрийте окрему сторінку: ", link("марафони", "/category/marathon"), ", ", link("напівмарафони", "/category/half_marathon"), ", ", link("трейли", "/category/trail"), ", ", link("триатлон", "/category/triathlon"), ". Усі види стартів — у ", link("категоріях змагань", "/category"), "."] },
    register,
    { q: "Чи можуть дати забігів змінитися?", a: ["Так. Дати, дистанції та умови участі визначає організатор і може їх змінювати. Перед реєстрацією й поїздкою перевіряйте інформацію на сторінці старту та на сайті організатора. Якщо зберегти старт у своєму акаунті, можна ввімкнути нагадування про зміну дати."] },
    { q: "Як додати свій старт у календар?", a: ["Організатори можуть самостійно й безкоштовно додати подію до календаря. Умови розміщення та рекламні послуги описані на сторінці ", link("«Організаторам»", "/for-organizers"), "."] },
  ] : [
    { q: "Where can I find the Ukraine race calendar?", a: ["The Ukraine race calendar is on this Fartlek page. It collects published runs, marathons, half marathons, trail races and other sports events with dates, venues, distances and organizers. You can filter by year, month, city, category and organizer."] },
    { q: `Which races will take place in ${SEASON_YEAR}?`, a: seasonAnswer(summary, lang, fmtDate, { uk: "України", en: "in Ukraine" }) },
    { q: "How do I find a race in my city?", a: ["Choose a city in the filter above the table or open a city calendar: ", ...cityLinks, ". Venues are also shown on the ", link("race map", "/map"), "."] },
    { q: "Where can I find marathons, half marathons, trail races and triathlons?", a: ["Choose a category in the calendar filter or open a dedicated page: ", link("marathons", "/category/marathon"), ", ", link("half marathons", "/category/half_marathon"), ", ", link("trail races", "/category/trail"), ", ", link("triathlon", "/category/triathlon"), ". All event types are in ", link("event categories", "/category"), "."] },
    register,
    { q: "Can race dates change?", a: ["Yes. The organizer sets the dates, distances and rules and may change them. Before registering or travelling, check the race page and the organizer's website. If you save a race in your account, you can turn on a reminder about date changes."] },
    { q: "How do I add my race to the calendar?", a: ["Organizers can add an event to the calendar themselves for free. Listing terms and promotion services are described on the ", link("For organizers", "/for-organizers"), " page."] },
  ];
}

const calendarLink = (lang: Lang) => link(lang === "uk" ? `календарі забігів ${SEASON_YEAR}` : `${SEASON_YEAR} race calendar`, `/calendar?year=${SEASON_YEAR}`);

/** Shared "where to find" and "how to register" answers for a category page. */
function commonCategoryFaq(lang: Lang, n: { ukWhat: string; ukOn: string; enWhat: string; enOne: string }): FaqItem[] {
  return lang === "uk" ? [
    { q: `Де знайти ${n.ukWhat} в Україні у ${SEASON_YEAR} році?`, a: ["Опубліковані старти цієї категорії показані вище на цій сторінці — їх можна відібрати за місяцем, містом, дистанцією та організатором. Дати на весь сезон також є в ", calendarLink(lang), ". Перелік поповнюється й не гарантує охоплення всіх змагань України."] },
    { q: `Як зареєструватися на ${n.ukOn}?`, a: ["Відкрийте картку старту. Якщо реєстрація проходить через Фартлек, увійдіть в акаунт, виберіть дистанцію й заповніть дані. Для стартів інших організаторів кнопка веде на їхній сайт або форму. Вартість, ліміти учасників і строки реєстрації визначає організатор."] },
  ] : [
    { q: `Where can I find ${n.enWhat} in Ukraine in ${SEASON_YEAR}?`, a: ["Published races in this category are listed above on this page; filter them by month, city, distance and organizer. Season dates are also in the ", calendarLink(lang), ". The list keeps growing and does not guarantee coverage of every event in Ukraine."] },
    { q: `How do I register for ${n.enOne}?`, a: ["Open the race card. If registration runs through Fartlek, sign in, choose a distance and fill in your details. For races by other organizers the button leads to their website or form. The organizer sets the price, participant limits and registration deadlines."] },
  ];
}

export function categoryFaq(category: EventCategory, lang: Lang): FaqItem[] {
  const uk = lang === "uk";
  const tips = link(uk ? "порадах бігунам" : "running tips", "/tips");
  switch (category) {
    case "marathon":
      return uk ? [
        { q: "Скільки кілометрів у марафоні?", a: ["Класична марафонська дистанція — 42 км 195 м (42,195 км). Довші дистанції належать до ", link("ультрамарафонів", "/category/ultra"), ", а удвічі коротша, 21,0975 км, — це ", link("напівмарафон", "/category/half_marathon"), "."] },
        ...commonCategoryFaq(lang, { ukWhat: "марафони", ukOn: "марафон", enWhat: "", enOne: "" }),
        { q: "Як підготуватися до марафону?", a: ["Марафон потребує тривалої й поступової підготовки, тому обирайте старт із запасом часу. Перед реєстрацією перевірте часовий ліміт, рельєф траси та вимоги організатора, зокрема щодо медичної довідки. Матеріали про тренування та відновлення зібрані в ", tips, "."] },
      ] : [
        { q: "How long is a marathon?", a: ["The classic marathon distance is 42.195 km (26.2 miles). Longer distances are ", link("ultramarathons", "/category/ultra"), ", and half of it, 21.0975 km, is a ", link("half marathon", "/category/half_marathon"), "."] },
        ...commonCategoryFaq(lang, { ukWhat: "", ukOn: "", enWhat: "marathons", enOne: "a marathon" }),
        { q: "How do I prepare for a marathon?", a: ["A marathon takes long, gradual preparation, so pick a race with enough time ahead. Before registering, check the time limit, the course profile and the organizer's requirements, including any medical certificate. Training and recovery articles are in our ", tips, "."] },
      ];
    case "half_marathon":
      return uk ? [
        { q: "Скільки кілометрів у напівмарафоні?", a: ["Напівмарафон — це 21 км 97,5 м (21,0975 км), рівно половина ", link("марафонської дистанції", "/category/marathon"), ". У розмовах її часто округлюють до 21 км або 21,1 км."] },
        { q: "Напівмарафон і півмарафон — це одне й те саме?", a: ["Так, це дві назви однієї дистанції — 21,0975 км. Організатори використовують обидва варіанти, тому в назвах стартів на Фартлек трапляються і «напівмарафон», і «півмарафон»."] },
        ...commonCategoryFaq(lang, { ukWhat: "напівмарафони", ukOn: "напівмарафон", enWhat: "", enOne: "" }),
        { q: "Як підготуватися до першого напівмарафону?", a: ["Обирайте старт із запасом часу на підготовку й перед реєстрацією перевірте часовий ліміт, рельєф траси та вимоги організатора. Матеріали про тренування, темп і відновлення зібрані в ", tips, "."] },
      ] : [
        { q: "How long is a half marathon?", a: ["A half marathon is 21.0975 km (13.1 miles), exactly half of the ", link("marathon distance", "/category/marathon"), ". It is often rounded to 21 km or 21.1 km."] },
        ...commonCategoryFaq(lang, { ukWhat: "", ukOn: "", enWhat: "half marathons", enOne: "a half marathon" }),
        { q: "How do I prepare for my first half marathon?", a: ["Pick a race that leaves enough time to train, and before registering check the time limit, the course profile and the organizer's requirements. Articles on training, pace and recovery are in our ", tips, "."] },
      ];
    case "trail":
      return uk ? [
        { q: "Що таке трейл?", a: ["Трейл, або трейлранінг, — це біг природним рельєфом: стежками, лісом, пагорбами чи горами. На відміну від шосейного забігу, траса має набір висоти й нерівне покриття, а результат залежить не лише від кілометражу."] },
        { q: "Які дистанції бувають на трейлах?", a: ["Від коротких трас у кілька кілометрів до ультрадистанцій на десятки й понад сто кілометрів. Важливий не тільки кілометраж, а й набір висоти, тому два трейли однакової довжини можуть дуже відрізнятися за складністю. Точні дистанції та профіль траси дивіться в описі старту."] },
        ...commonCategoryFaq(lang, { ukWhat: "трейли", ukOn: "трейл", enWhat: "", enOne: "" }),
        { q: "Що перевірити перед реєстрацією на трейл?", a: ["Прочитайте в організатора опис маршруту, набір висоти, часові ліміти та перелік обов'язкового спорядження — на багатьох трейлах без нього не допускають до старту. Для першого разу краще обрати коротку дистанцію."] },
      ] : [
        { q: "What is trail running?", a: ["Trail running is running on natural terrain: paths, forest, hills or mountains. Unlike a road race, the course has elevation gain and uneven ground, so the result depends on more than distance."] },
        { q: "What distances do trail races have?", a: ["From short courses of a few kilometres to ultra distances of tens of kilometres and beyond a hundred. Elevation gain matters as much as distance, so two trails of the same length can differ a lot in difficulty. See the race description for exact distances and the course profile."] },
        ...commonCategoryFaq(lang, { ukWhat: "", ukOn: "", enWhat: "trail races", enOne: "a trail race" }),
        { q: "What should I check before registering for a trail race?", a: ["Read the organizer's route description, elevation gain, time limits and mandatory gear list — many trail races do not let you start without it. For a first trail, a short distance is a better choice."] },
      ];
    case "triathlon":
      return uk ? [
        { q: "Що таке триатлон?", a: ["Триатлон — це вид спорту, у якому учасник поспіль долає три етапи: плавання, велогонку та біг. Час рахується від старту плавання до фінішу бігу разом із переходами між етапами."] },
        { q: "Які дистанції є в триатлоні?", a: ["Найпоширеніші формати: спринт — 750 м плавання, 20 км велосипедом і 5 км бігу; олімпійська дистанція — 1,5 км, 40 км і 10 км; середня («половинка») — 1,9 км, 90 км і 21,1 км; повна — 3,8 км, 180 км і 42,2 км. Організатори можуть змінювати довжину етапів, тому точні дистанції дивіться в описі старту."] },
        ...commonCategoryFaq(lang, { ukWhat: "старти з триатлону", ukOn: "триатлон", enWhat: "", enOne: "" }),
        { q: "Які ще є мультиспортивні старти?", a: ["На Фартлек окремо зібрані ", link("акватлон", "/category/aquathlon"), " (плавання й біг) і ", link("дуатлон", "/category/duathlon"), " (біг і велогонка), а також ", link("запливи", "/category/swim"), " та ", link("велогонки", "/category/cycling"), "."] },
      ] : [
        { q: "What is a triathlon?", a: ["Triathlon is a sport in which athletes complete three legs back to back: swimming, cycling and running. Time runs from the swim start to the run finish, transitions included."] },
        { q: "What are the triathlon distances?", a: ["The most common formats are sprint — 750 m swim, 20 km bike, 5 km run; Olympic — 1.5 km, 40 km and 10 km; middle (half) — 1.9 km, 90 km and 21.1 km; full — 3.8 km, 180 km and 42.2 km. Organizers may adjust leg lengths, so check the race description for exact distances."] },
        ...commonCategoryFaq(lang, { ukWhat: "", ukOn: "", enWhat: "triathlon races", enOne: "a triathlon" }),
        { q: "What other multisport races are there?", a: ["Fartlek also lists ", link("aquathlon", "/category/aquathlon"), " (swim and run) and ", link("duathlon", "/category/duathlon"), " (run and bike), as well as ", link("swims", "/category/swim"), " and ", link("cycling races", "/category/cycling"), "."] },
      ];
    default:
      return [];
  }
}
