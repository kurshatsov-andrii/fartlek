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

export interface SeasonSummary { total: number }

/** Counts the season's published starts; individual starts are never named, so the answer does not go stale. */
export function seasonSummary(rows: { event_date: string }[], year: string = SEASON_YEAR): SeasonSummary {
  return { total: rows.filter((r) => r.event_date.startsWith(year)).length };
}

function seasonAnswer(s: SeasonSummary, lang: Lang, where: { uk: string; en: string }): FaqPart[] {
  if (s.total === 0) {
    return [lang === "uk"
      ? `На ${SEASON_YEAR} рік у календарі забігів ${where.uk} стартів ще не опубліковано. Календар поповнюється, щойно організатори оголошують дати, тож загляньте сюди пізніше.`
      : `No ${SEASON_YEAR} races ${where.en} have been published in the calendar yet. It is updated as organizers announce dates, so check back later.`];
  }
  if (lang === "uk") {
    return [
      `Зараз у календарі забігів ${where.uk} на ${SEASON_YEAR} рік опубліковано стартів: ${s.total}.`,
      " Повний перелік із датами, місцями й дистанціями — у таблиці вище. Календар поповнюється, а дати можуть змінюватися, тому перед реєстрацією звіряйте їх на сторінці старту та в організатора.",
    ];
  }
  return [
    `The calendar currently lists ${s.total} ${SEASON_YEAR} race${s.total === 1 ? "" : "s"} ${where.en}.`,
    " The full list with dates, venues and distances is in the table above. The calendar keeps growing and dates may change, so check the race page and the organizer before registering.",
  ];
}

export function calendarFaq(opts: {
  lang: Lang;
  summary: SeasonSummary;
  city?: { scope: string; ukGen: string; en: string };
  cities: { scope: string; uk: string; en: string }[];
}): FaqItem[] {
  const { lang, summary, city, cities } = opts;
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
      { q: `Які забіги ${city.ukGen} заплановані на ${SEASON_YEAR} рік?`, a: seasonAnswer(summary, lang, { uk: city.ukGen, en: `in ${city.en}` }) },
      register,
      { q: "Де подивитися забіги в інших містах України?", a: ["Усі старти зібрані в ", link("календарі забігів України", "/calendar"), ". Окремі міські календарі: ", ...cityLinks, ". Старти також можна знайти на ", link("мапі", "/map"), "."] },
    ] : [
      { q: `Where can I find the ${city.en} race calendar?`, a: [`This page lists the published races in ${city.en}: dates, venues, distances and organizers. You can filter them by year, month, category and organizer.`] },
      { q: `Which races are planned in ${city.en} in ${SEASON_YEAR}?`, a: seasonAnswer(summary, lang, { uk: city.ukGen, en: `in ${city.en}` }) },
      register,
      { q: "Where can I see races in other Ukrainian cities?", a: ["All races are in the ", link("Ukraine race calendar", "/calendar"), ". City calendars: ", ...cityLinks, ". You can also find races on the ", link("map", "/map"), "."] },
    ];
  }

  return uk ? [
    { q: "Де знайти календар забігів України?", a: ["Календар забігів України — на цій сторінці Фартлек. У ньому зібрані опубліковані забіги, пробіги, марафони, напівмарафони, трейли та інші спортивні старти з датами, місцями проведення, дистанціями й організаторами. Старти можна відібрати за роком, місяцем, містом, категорією та організатором."] },
    { q: `Які старти будуть у ${SEASON_YEAR} році?`, a: seasonAnswer(summary, lang, { uk: "України", en: "in Ukraine" }) },
    { q: "Як знайти забіг у своєму місті?", a: ["Виберіть місто у фільтрі над таблицею або відкрийте міський календар: ", ...cityLinks, ". Місця проведення також показані на ", link("мапі стартів", "/map"), "."] },
    { q: "Де знайти марафони, напівмарафони, трейли та триатлони?", a: ["Виберіть категорію у фільтрі календаря або відкрийте окрему сторінку: ", link("марафони", "/category/marathon"), ", ", link("напівмарафони", "/category/half_marathon"), ", ", link("трейли", "/category/trail"), ", ", link("триатлон", "/category/triathlon"), ". Усі види стартів — у ", link("категоріях змагань", "/category"), "."] },
    register,
    { q: "Чи можуть дати забігів змінитися?", a: ["Так. Дати, дистанції та умови участі визначає організатор і може їх змінювати. Перед реєстрацією й поїздкою перевіряйте інформацію на сторінці старту та на сайті організатора. Якщо зберегти старт у своєму акаунті, можна ввімкнути нагадування про зміну дати."] },
    { q: "Як додати свій старт у календар?", a: ["Організатори можуть самостійно й безкоштовно додати подію до календаря. Умови розміщення та рекламні послуги описані на сторінці ", link("«Організаторам»", "/for-organizers"), "."] },
  ] : [
    { q: "Where can I find the Ukraine race calendar?", a: ["The Ukraine race calendar is on this Fartlek page. It collects published runs, marathons, half marathons, trail races and other sports events with dates, venues, distances and organizers. You can filter by year, month, city, category and organizer."] },
    { q: `Which races will take place in ${SEASON_YEAR}?`, a: seasonAnswer(summary, lang, { uk: "України", en: "in Ukraine" }) },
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
    default: {
      const spec = OTHER_CATEGORY_FAQ[category];
      if (!spec) return [];
      const own = (items: Record<Lang, FaqItem>[]) => items.map((i) => i[lang]);
      return [...own(spec.lead), ...commonCategoryFaq(lang, spec.names), ...own(spec.tail)];
    }
  }
}

interface CategorySpec {
  names: { ukWhat: string; ukOn: string; enWhat: string; enOne: string };
  lead: Record<Lang, FaqItem>[];
  tail: Record<Lang, FaqItem>[];
}

const organizerNote = {
  uk: " Точні дистанції та умови участі дивіться в описі старту.",
  en: " See the race description for exact distances and entry rules.",
};

/** Categories other than marathon, half marathon, trail and triathlon. */
const OTHER_CATEGORY_FAQ: Partial<Record<EventCategory, CategorySpec>> = {
  run: {
    names: { ukWhat: "забіги", ukOn: "забіг", enWhat: "running races", enOne: "a running race" },
    lead: [
      {
        uk: { q: "Які дистанції бувають на забігах?", a: ["Найчастіше це 5 км і 10 км, а також короткі дистанції на 1–3 км і дитячі забіги. Довші дистанції зібрані окремо: ", link("напівмарафони", "/category/half_marathon"), " і ", link("марафони", "/category/marathon"), "." + organizerNote.uk] },
        en: { q: "What distances do running races have?", a: ["Most often 5 km and 10 km, plus short 1–3 km distances and kids' runs. Longer distances are listed separately: ", link("half marathons", "/category/half_marathon"), " and ", link("marathons", "/category/marathon"), "." + organizerNote.en] },
      },
    ],
    tail: [
      {
        uk: { q: "Чи можна брати участь у забігу початківцю?", a: ["Так, для першого старту зазвичай обирають коротку дистанцію. Перед реєстрацією перевірте часовий ліміт, вікові обмеження та вимоги організатора, зокрема щодо медичної довідки. Матеріали про підготовку зібрані в ", link("порадах бігунам", "/tips"), "."] },
        en: { q: "Can a beginner take part in a race?", a: ["Yes, a short distance is the usual choice for a first race. Before registering, check the time limit, age restrictions and the organizer's requirements, including any medical certificate. Training articles are in our ", link("running tips", "/tips"), "."] },
      },
    ],
  },
  cross: {
    names: { ukWhat: "кроси", ukOn: "крос", enWhat: "cross country races", enOne: "a cross country race" },
    lead: [
      {
        uk: { q: "Що таке крос?", a: ["Крос — це біг пересіченою місцевістю: парком, лісом, полем або ґрунтовими доріжками, зазвичай колами на порівняно короткій трасі." + organizerNote.uk] },
        en: { q: "What is cross country running?", a: ["Cross country is running over natural ground — parks, forest, fields or dirt paths — usually in laps on a fairly short course." + organizerNote.en] },
      },
      {
        uk: { q: "Чим крос відрізняється від трейлу?", a: ["Крос зазвичай коротший і проходить колами по відносно рівній місцевості. ", link("Трейл", "/category/trail"), " — це довші маршрути зі значним набором висоти, часто в горах."] },
        en: { q: "How is cross country different from trail running?", a: ["Cross country is usually shorter and run in laps on fairly even ground. ", link("Trail running", "/category/trail"), " means longer routes with significant elevation gain, often in the mountains."] },
      },
    ],
    tail: [],
  },
  ultra: {
    names: { ukWhat: "ультрамарафони", ukOn: "ультрамарафон", enWhat: "ultramarathons", enOne: "an ultramarathon" },
    lead: [
      {
        uk: { q: "Що таке ультрамарафон?", a: ["Ультрамарафон — це забіг на дистанцію, довшу за ", link("марафонську", "/category/marathon"), " (42,195 км). Буває на фіксовану дистанцію, наприклад 50 чи 100 км, або на час — 6, 12 чи 24 години." + organizerNote.uk] },
        en: { q: "What is an ultramarathon?", a: ["An ultramarathon is a race longer than the ", link("marathon distance", "/category/marathon"), " (42.195 km). It can be a fixed distance, such as 50 or 100 km, or timed — 6, 12 or 24 hours." + organizerNote.en] },
      },
    ],
    tail: [
      {
        uk: { q: "Що перевірити перед реєстрацією на ультрамарафон?", a: ["Прочитайте в організатора часові ліміти й контрольні точки, розташування пунктів харчування, перелік обов'язкового спорядження та вимоги до досвіду чи медичної довідки. Ультрадистанції на природному рельєфі також є серед ", link("трейлів", "/category/trail"), "."] },
        en: { q: "What should I check before registering for an ultramarathon?", a: ["Read the organizer's time limits and cut-offs, aid station locations, mandatory gear list and any experience or medical certificate requirements. Ultra distances on natural terrain are also listed among ", link("trail races", "/category/trail"), "."] },
      },
    ],
  },
  ocr: {
    names: { ukWhat: "перегони з перешкодами (OCR)", ukOn: "перегони з перешкодами", enWhat: "obstacle course races (OCR)", enOne: "an obstacle course race" },
    lead: [
      {
        uk: { q: "Що таке OCR?", a: ["OCR (Obstacle Course Racing) — це перегони з перешкодами: учасники біжать трасою й долають стіни, канати, рукоходи, перенесення вантажів, воду та бруд."] },
        en: { q: "What is OCR?", a: ["OCR (Obstacle Course Racing) is running a course while clearing obstacles: walls, ropes, monkey bars, carries, water and mud."] },
      },
      {
        uk: { q: "Які формати бувають на перегонах з перешкодами?", a: ["Організатори зазвичай пропонують кілька форматів із різною довжиною траси й кількістю перешкод: індивідуальний, командний, дитячий і сімейний. Правила проходження перешкод і штрафи за непройдену перешкоду в кожного організатора свої." + organizerNote.uk] },
        en: { q: "What formats do obstacle races have?", a: ["Organizers usually offer several formats with different course lengths and obstacle counts: individual, team, kids and family. Each organizer sets its own obstacle rules and penalties for a failed obstacle." + organizerNote.en] },
      },
    ],
    tail: [],
  },
  online: {
    names: { ukWhat: "онлайн-забіги", ukOn: "онлайн-забіг", enWhat: "online races", enOne: "an online race" },
    lead: [
      {
        uk: { q: "Що таке онлайн-забіг?", a: ["Онлайн-забіг, або віртуальний забіг, — це старт, у якому учасник долає дистанцію самостійно, у зручному місці, у визначений організатором день або період."] },
        en: { q: "What is an online race?", a: ["An online, or virtual, race is one where you cover the distance on your own, wherever suits you, on the day or within the period the organizer sets."] },
      },
      {
        uk: { q: "Як зараховують результат онлайн-забігу?", a: ["Зазвичай учасник записує пробіжку у спортивному застосунку або на годиннику й надсилає організатору підтвердження — трек чи знімок екрана. Спосіб підтвердження, строки та умови отримання медалі визначає організатор, тож перевірте їх в описі старту."] },
        en: { q: "How is an online race result recorded?", a: ["Usually you record the run in a sports app or on a watch and send the organizer proof — a track or a screenshot. The organizer sets the proof method, deadlines and medal terms, so check them in the race description."] },
      },
    ],
    tail: [],
  },
  swim: {
    names: { ukWhat: "запливи", ukOn: "заплив", enWhat: "swimming events", enOne: "a swim" },
    lead: [
      {
        uk: { q: "Які бувають запливи?", a: ["Запливи проходять на відкритій воді — у річці, озері чи морі — або в басейні. Дистанції різні: від кількох сотень метрів до кількох кілометрів." + organizerNote.uk] },
        en: { q: "What kinds of swimming events are there?", a: ["Swims are held in open water — a river, lake or the sea — or in a pool. Distances range from a few hundred metres to several kilometres." + organizerNote.en] },
      },
    ],
    tail: [
      {
        uk: { q: "Що перевірити перед запливом на відкритій воді?", a: ["Дізнайтеся в організатора очікувану температуру води, чи дозволений або обов'язковий гідрокостюм, чи потрібен сигнальний буй, який часовий ліміт і як організовано безпеку на воді. Плавання разом із бігом — це ", link("акватлон", "/category/aquathlon"), ", а з велогонкою й бігом — ", link("триатлон", "/category/triathlon"), "."] },
        en: { q: "What should I check before an open water swim?", a: ["Ask the organizer about the expected water temperature, whether a wetsuit is allowed or required, whether a tow float is needed, the time limit and how water safety is arranged. Swimming plus running is ", link("aquathlon", "/category/aquathlon"), ", and with cycling and running it is ", link("triathlon", "/category/triathlon"), "."] },
      },
    ],
  },
  aquathlon: {
    names: { ukWhat: "старти з акватлону", ukOn: "акватлон", enWhat: "aquathlon races", enOne: "an aquathlon" },
    lead: [
      {
        uk: { q: "Що таке акватлон?", a: ["Акватлон — це мультиспортивний старт із двох видів: плавання та бігу, без велоетапу. Формат буває «плавання — біг» або «біг — плавання — біг»." + organizerNote.uk] },
        en: { q: "What is aquathlon?", a: ["Aquathlon is a multisport race with two disciplines: swimming and running, with no bike leg. The format is either swim–run or run–swim–run." + organizerNote.en] },
      },
      {
        uk: { q: "Чим акватлон відрізняється від триатлону й дуатлону?", a: ["У ", link("триатлоні", "/category/triathlon"), " три етапи — плавання, велогонка й біг. В акватлоні немає велоетапу, а в ", link("дуатлоні", "/category/duathlon"), " немає плавання: там біг поєднано з велогонкою."] },
        en: { q: "How is aquathlon different from triathlon and duathlon?", a: [link("Triathlon", "/category/triathlon"), " has three legs — swim, bike and run. Aquathlon has no bike leg, and ", link("duathlon", "/category/duathlon"), " has no swim: it combines running and cycling."] },
      },
    ],
    tail: [],
  },
  duathlon: {
    names: { ukWhat: "старти з дуатлону", ukOn: "дуатлон", enWhat: "duathlon races", enOne: "a duathlon" },
    lead: [
      {
        uk: { q: "Що таке дуатлон?", a: ["Дуатлон — це мультиспортивний старт без плавання: учасник поспіль долає біг, велогонку і ще один біговий етап." + organizerNote.uk] },
        en: { q: "What is duathlon?", a: ["Duathlon is a multisport race without swimming: athletes complete a run, a bike leg and a second run back to back." + organizerNote.en] },
      },
      {
        uk: { q: "Чим дуатлон відрізняється від триатлону й акватлону?", a: ["У ", link("триатлоні", "/category/triathlon"), " перший етап — плавання, а в дуатлоні його замінює біг. В ", link("акватлоні", "/category/aquathlon"), " навпаки немає велоетапу: там лише плавання й біг."] },
        en: { q: "How is duathlon different from triathlon and aquathlon?", a: ["In ", link("triathlon", "/category/triathlon"), " the first leg is a swim; in duathlon a run replaces it. ", link("Aquathlon", "/category/aquathlon"), " instead has no bike leg: only swimming and running."] },
      },
    ],
    tail: [],
  },
  cycling: {
    names: { ukWhat: "велогонки", ukOn: "велогонку", enWhat: "cycling races", enOne: "a cycling race" },
    lead: [
      {
        uk: { q: "Які бувають велогонки?", a: ["Серед аматорських стартів найчастіше трапляються шосейні гонки, гонки на гірських велосипедах (MTB), гравійні заїзди та веломарафони на довгі дистанції." + organizerNote.uk] },
        en: { q: "What kinds of cycling races are there?", a: ["Amateur events are most often road races, mountain bike (MTB) races, gravel rides and long-distance cycling marathons." + organizerNote.en] },
      },
    ],
    tail: [
      {
        uk: { q: "Що перевірити перед реєстрацією на велогонку?", a: ["Дізнайтеся в організатора, який тип велосипеда допускається, чи обов'язковий шолом, яке покриття й рельєф траси та чи буде перекрито рух транспорту. Велоетап разом із бігом — це ", link("дуатлон", "/category/duathlon"), ", а з плаванням і бігом — ", link("триатлон", "/category/triathlon"), "."] },
        en: { q: "What should I check before registering for a cycling race?", a: ["Ask the organizer which bike types are allowed, whether a helmet is mandatory, the surface and profile of the course and whether roads will be closed to traffic. Cycling plus running is ", link("duathlon", "/category/duathlon"), ", and with swimming and running it is ", link("triathlon", "/category/triathlon"), "."] },
      },
    ],
  },
  jumps: {
    names: { ukWhat: "змагання зі стрибків", ukOn: "змагання зі стрибків", enWhat: "jump events", enOne: "a jump event" },
    lead: [
      {
        uk: { q: "Які змагання є в категорії «Стрибки»?", a: ["У цій категорії зібрані змагання зі стрибкових дисциплін — у довжину, у висоту та інших. Програму, вікові групи й правила визначає організатор, тож дивіться їх в описі конкретного старту."] },
        en: { q: "Which events are in the Jumps category?", a: ["This category collects jumping events — long jump, high jump and others. The organizer sets the programme, age groups and rules, so see the description of each event."] },
      },
    ],
    tail: [],
  },
  ski: {
    names: { ukWhat: "лижні перегони", ukOn: "лижні перегони", enWhat: "cross-country ski races", enOne: "a ski race" },
    lead: [
      {
        uk: { q: "Які бувають лижні перегони?", a: ["Перегони проходять класичним або вільним (ковзанярським) стилем на підготовлених трасах. Дистанції різні — від коротких до лижних марафонів." + organizerNote.uk] },
        en: { q: "What kinds of ski races are there?", a: ["Races are held in classic or free (skating) technique on prepared tracks. Distances range from short ones to ski marathons." + organizerNote.en] },
      },
    ],
    tail: [
      {
        uk: { q: "Що перевірити перед реєстрацією на лижні перегони?", a: ["Дізнайтеся в організатора, яким стилем проходить дистанція, який рельєф траси й часовий ліміт. Старт залежить від снігу, тому дату можуть перенести — звіряйте її на сторінці старту незадовго до події."] },
        en: { q: "What should I check before registering for a ski race?", a: ["Ask the organizer which technique the distance uses, the course profile and the time limit. Races depend on snow, so the date may move — check the race page shortly before the event."] },
      },
    ],
  },
};
