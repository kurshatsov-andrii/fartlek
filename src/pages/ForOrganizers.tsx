import { Link } from "@/lib/router-compat";
import {
  ArrowRight, ArrowLeft, Check, CreditCard, Users, Trophy, MessageSquare, BarChart3, Megaphone,
  ClipboardList, CalendarDays, QrCode, Sparkles, ShieldCheck, HelpCircle, Truck, Route, BadgeCheck,
  Send, Gift, Globe, Share2, Infinity as InfinityIcon, Calculator, Search, Wallet,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/hooks/useAuth";
import { FACEBOOK_GROUP_URL, INSTAGRAM_URL, TELEGRAM_CHANNEL_URL } from "@/lib/social";

const TELEGRAM_CONTACT_URL = "https://t.me/Andres_K";
const TELEGRAM_CONTACT_HANDLE = "@Andres_K";
const PAY_ANY_AMOUNT_URL = "https://secure.wayforpay.com/button/b09b8f61c9f10";
const PAY_AD_SERVICES_URL = "https://secure.wayforpay.com/button/bd7477dcad11d";

const ForOrganizers = () => {
  const { lang } = useApp();
  const { isOrganizer } = useAuth();
  const uk = lang === "uk";

  const t = uk ? {
    back: "На головну",
    badge: "Послуги для організаторів · 2027",
    h1a: "Просувайте свої старти,",
    h1b: "залучайте нових учасників",
    lead: "Розвивайте спортивну спільноту разом із Фартлек!",
    sub: "Фартлек — інформаційний спортивний портал та платформа пошуку спортивних подій. Ми допомагаємо бігунам знаходити цікаві змагання, а організаторам — представляти свої старти, залучати нових учасників і приймати реєстрації на платформі.",
    sub2: "На сайті Фартлек зібрані сторінки змагань, календар, каталог стартів та інтерактивна мапа спортивних подій. Організатори можуть скористатися як безкоштовними можливостями, так і платними послугами просування та реєстрації.",
    since: "Умови й ціни діють з 1 січня 2027 року",
    ctaOrder: "Замовити в Telegram",
    ctaServices: "Переглянути послуги",
    audienceTitle: "Аудиторія Фартлек",
    audienceSub: "Інформаційні ресурси Фартлек об'єднують бігунів та любителів спорту",
    audience: [
      { v: "3 980+", l: "підписників у Telegram", href: TELEGRAM_CHANNEL_URL },
      { v: "2 210+", l: "підписників в Instagram", href: INSTAGRAM_URL },
      { v: "1 045+", l: "учасників у Facebook", href: FACEBOOK_GROUP_URL },
      { v: "770+", l: "спортсменів в аудиторії сайту", href: "" },
    ],
    searchTitle: "Фартлек легко знайти в Google",
    searchValue: "100+",
    searchLabel: "відвідувань сайту щодня",
    searchText: "Сайт просунутий у пошуку Google та в ШІ-пошуку, тож ваше змагання знаходять і ті, хто ще не підписаний на наші соцмережі.",
    otherAdTitle: "Інша реклама в Telegram-каналі",
    otherAdPrice: "1000 грн",
    otherAdPriceNote: "за рекламну публікацію",
    otherAdText: "У Telegram-каналі Фартлек можна розмістити рекламу не лише змагань, а й товарів та послуг для спортсменів.",
    otherAdOnly: "Тільки спортивна тематика",
    otherAdSports: "біг · вело · плавання · триатлон",
    otherAdExamples: "одяг, кросівки, конференції, сервіси та інше спортивної тематики",
    otherAdPay: "Сплатити рекламні послуги",
    payTitle: "Оплата послуг",
    payText: "Оплата приймається на рахунок ФОП через платіжну систему WayForPay. Суму узгодьте з нами в Telegram, а потім сплатіть за посиланням.",
    payBtn: "Сплатити будь-яку суму",
    freeBadge: "Безкоштовно",
    freeTitle: "Безкоштовні можливості",
    free: [
      {
        icon: Users,
        title: "Сторінка бігового клубу або спортивної організації",
        text: "Кожен біговий клуб, спортивна організація або ініціатива може безкоштовно створити власну сторінку на сайті Фартлек.",
        items: ["назва та опис клубу або організації", "логотип чи фотографія", "контактна інформація", "посилання на сайт і соціальні мережі"],
        cta: isOrganizer ? "Панель організатора" : "Створити сторінку",
        to: isOrganizer ? "/organizer" : "/auth?role=organizer",
      },
      {
        icon: CalendarDays,
        title: "Безкоштовне додавання події до календаря",
        text: "Організатори можуть самостійно та безкоштовно додавати спортивні події на сторінку календаря Фартлек.",
        items: ["назва, дата та місце проведення події", "основна інформація про захід", "дистанції та інші деталі", "посилання на зовнішню реєстрацію"],
        cta: "Відкрити календар",
        to: "/calendar",
      },
    ],
    freeNote: "Безкоштовне додавання події до календаря не включає рекламних публікацій у соціальних мережах та окремого рекламного просування.",
    paidBadge: "Платні послуги",
    paidTitle: "Платні послуги",
    priceLabel: "Вартість",
    slotPrice: "як найдорожчий дорослий слот",
    slotPriceNote: "на вашому змаганні",
    adTitle: "Повне рекламне розміщення змагання",
    adText: "Повне рекламне розміщення допомагає представити змагання на всіх основних інформаційних ресурсах Фартлек.",
    adSiteTitle: "Сайт Фартлек",
    adSite: ["окрема сторінка змагання з описом та основною інформацією", "розміщення в каталозі стартів", "додавання до календаря спортивних подій", "відображення на інтерактивній мапі", "посилання на офіційну реєстрацію"],
    adSocialTitle: "Соціальні мережі Фартлек",
    adSocial: ["Telegram — рекламна публікація для бігової аудиторії", "Facebook — публікація про змагання", "Instagram — візуальна презентація старту"],
    regTitle: "Організація реєстрації на змагання через Фартлек",
    regText: "Фартлек створює сторінку змагання на платформі, де учасники можуть ознайомитися з умовами, обрати доступний стартовий пакет і зареєструватися безпосередньо на сайті.",
    regIncludes: "У послугу входить",
    reg: ["створення сторінки змагання", "налаштування реєстрації учасників", "розміщення інформації про дистанції та стартові пакети", "прийом реєстрацій через платформу Фартлек", "повне рекламне розміщення на сайті, у Telegram, Facebook та Instagram"],
    includedTitle: "Реклама вже включена у вартість реєстрації",
    includedText: "Якщо ви організовуєте реєстрацію учасників через платформу Фартлек, повне рекламне розміщення вашого змагання на всіх наших інформаційних ресурсах уже включене у вартість.",
    includedStrong: "Ви платите один раз — і отримуєте реєстрацію та рекламу!",
    includedNote: "Якщо організатор замовляє і рекламу, і реєстрацію через Фартлек, послуги не оплачуються окремо. Загальна вартість залишається рівною вартості найдорожчого дорослого слоту.",
    tgTitle: "Додаткова рекламна публікація у Telegram",
    tgPrice: "300 грн",
    tgPriceNote: "за кожну додаткову публікацію",
    tgText: "Для змагань, які вже розміщені на Фартлек, можна замовити додаткові рекламні публікації в Telegram-каналі. Це допоможе повторно привернути увагу до старту та нагадати про реєстрацію.",
    tg: ["відкриття реєстрації", "зміна вартості стартових пакетів", "завершення реєстрації або обмежена кількість місць", "наближення дати змагання", "інші важливі новини та оновлення"],
    exampleTitle: "Приклад розрахунку",
    exampleSub: "Якщо найдорожчий дорослий слот на вашому змаганні коштує 800 грн:",
    exampleHead: ["Послуга", "Вартість"],
    example: [
      ["Повне рекламне розміщення", "800 грн"],
      ["Реєстрація через Фартлек разом із рекламою", "800 грн"],
      ["Додаткова публікація в Telegram", "300 грн"],
    ],
    foreverTitle: "Розміщення без обмеження терміну",
    foreverText: "Інформація про змагання залишається на сайті Фартлек без обмеження терміну. Сторінка старту продовжує бути доступною після завершення події, що допомагає зберігати історію спортивних заходів та формувати архів змагань.",
    whyTitle: "Чому варто співпрацювати з Фартлек?",
    why: ["залучати нових учасників з різних міст України", "отримувати додаткове охоплення цільової аудиторії", "підвищувати впізнаваність спортивного заходу", "просувати змагання за межами власних соціальних мереж", "нагадувати потенційним учасникам про реєстрацію", "формувати постійну аудиторію для майбутніх стартів"],
    whySlogan: "Один старт — кілька каналів комунікації з біговою аудиторією",
    benefitsTitle: "Інструменти для реєстрації на платформі",
    benefitsSub: "Все, що потрібно організатору — без Excel-таблиць і ручних списків",
    howTitle: "Як це працює",
    howSub: "Від реєстрації до протоколу результатів — за 5 кроків",
    steps: [
      { icon: ClipboardList, title: "Зареєструйтесь як організатор", text: "Створіть акаунт і профіль організатора або клубу — це безкоштовно." },
      { icon: CalendarDays, title: "Створіть подію та дистанції", text: "Назва, дата, місто, дистанції, ціни, ліміт учасників і фото траси." },
      { icon: QrCode, title: "Поділіться посиланням", text: "Посилання та сторінка події готові для соцмереж, чатів і афіш." },
      { icon: CreditCard, title: "Приймайте реєстрації й оплати", text: "Учасники реєструються й оплачують карткою. Бачите статуси в реальному часі." },
      { icon: Trophy, title: "Публікуйте результати", text: "Імпорт хронометражу, категорії, DNS/DNF, сертифікати фінішера й стартові номери." },
    ],
    benefits: [
      { icon: CreditCard, title: "Реєстрація та оплати", text: "Онлайн-оплата карткою (LiqPay, WayForPay), промокоди, лиміти слотів, автоматичні статуси оплат." },
      { icon: Users, title: "Учасники під контролем", text: "Списки учасників, експорт у XLSX, стартові номери, згоди учасників, групи та категорії." },
      { icon: Trophy, title: "Результати та нагороди", text: "Протокол результатів, місця в категоріях, DNS/DNF, сертифікати фінішера, цифрові стартові номери." },
      { icon: MessageSquare, title: "Спілкування з учасниками", text: "Чат події, email-розсилки, нагадування про оплату, зміни та відміни — все з панелі." },
      { icon: Truck, title: "Доставка стартових пакетів", text: "Учасники самі обирають відділення Нової пошти — ви бачите адресу доставки кожного учасника." },
      { icon: Route, title: "Траси та GPX", text: "Завантажуйте GPX-треки й фото траси — учасники заздалегідь бачать маршрут і профіль дистанції." },
      { icon: BadgeCheck, title: "Статус реєстрації з джерелом", text: "Позначайте, чи реєстрація відкрита, із посиланням на джерело та датою перевірки — учасники довіряють перевіреним даним." },
      { icon: BarChart3, title: "Аналітика події", text: "Перегляди сторінок, реєстрації, хто з учасників онлайн — бачите, як йде підготовка." },
      { icon: ShieldCheck, title: "Захист від ботів", text: "Cloudflare Turnstile, валідація даних і контроль тимчасових email — чистий список учасників." },
    ],
    faqTitle: "Часті питання",
    faq: [
      { q: "Скільки це коштує?", a: "Сторінка клубу чи організації та додавання події до календаря — безкоштовно. Повне рекламне розміщення або реєстрація через Фартлек разом із рекламою коштують як найдорожчий дорослий слот на вашому змаганні. Додаткова публікація в Telegram — 300 грн, інша реклама спортивної тематики в Telegram-каналі — 1000 грн. Оплата — на рахунок ФОП через WayForPay." },
      { q: "Чи треба платити окремо за рекламу, якщо реєстрація йде через Фартлек?", a: "Ні. Повне рекламне розміщення вже включене у вартість реєстрації — ви платите один раз." },
      { q: "Чи можна проводити подію без хронометражу?", a: "Так. Реєстрація, оплати, список учасників і стартові номери працюють і без офіційного хронометражу — результати можна додати пізніше або не додавати." },
      { q: "Чи можна редагувати подію після публікації?", a: "Так, у будь-який момент. Зміни та відміни показуються учасникам, а про важливі оновлення можна надіслати розсилку." },
      { q: "Як учасники платять?", a: "Карткою через LiqPay або WayForPay. Статус оплати оновлюється автоматично, а ви бачите його в списку учасників і можете експортувати в XLSX." },
      { q: "Чи можна організувати подію разом з іншими?", a: "Так, ви можете додати співорганізаторів до будь-якої події — вони матимуть доступ до учасників і налаштувань." },
    ],
    finalTitle: "Замовити послугу",
    finalLead: "Ви організовуєте змагання — Фартлек допомагає знайти учасників!",
    finalSub: "Щоб додати клуб або організацію, безкоштовно розмістити подію в календарі, замовити рекламне просування чи організувати реєстрацію на Фартлек — напишіть нам у Telegram.",
    tgContact: "Telegram для зв'язку",
    contactBtn: "Інші контакти",
    tagline: "Фартлек — допомагаємо спортивним подіям знаходити своїх учасників.",
  } : {
    back: "Back home",
    badge: "Services for organizers · 2027",
    h1a: "Promote your races,",
    h1b: "reach new participants",
    lead: "Grow the sports community together with Fartlek!",
    sub: "Fartlek is a sports information portal and a platform for finding sports events. We help runners discover interesting races, and organizers present their events, reach new participants and accept registrations on the platform.",
    sub2: "The Fartlek website brings together race pages, a calendar, a catalog of starts and an interactive map of sports events. Organizers can use both the free options and paid promotion and registration services.",
    since: "Terms and prices apply from 1 January 2027",
    ctaOrder: "Order via Telegram",
    ctaServices: "View services",
    audienceTitle: "Fartlek audience",
    audienceSub: "Fartlek channels bring together runners and sports enthusiasts",
    audience: [
      { v: "3,980+", l: "Telegram subscribers", href: TELEGRAM_CHANNEL_URL },
      { v: "2,210+", l: "Instagram followers", href: INSTAGRAM_URL },
      { v: "1,045+", l: "Facebook members", href: FACEBOOK_GROUP_URL },
      { v: "770+", l: "athletes in the site audience", href: "" },
    ],
    searchTitle: "Fartlek is easy to find on Google",
    searchValue: "100+",
    searchLabel: "site visits every day",
    searchText: "The site ranks in Google search and in AI search, so your race is found even by people who do not follow our social channels yet.",
    otherAdTitle: "Other advertising in the Telegram channel",
    otherAdPrice: "1000 UAH",
    otherAdPriceNote: "per promotional post",
    otherAdText: "The Fartlek Telegram channel can also promote products and services for athletes, not only races.",
    otherAdOnly: "Sports topics only",
    otherAdSports: "running · cycling · swimming · triathlon",
    otherAdExamples: "apparel, running shoes, conferences, services and other sports-related offers",
    otherAdPay: "Pay for advertising services",
    payTitle: "Payment",
    payText: "Payments are accepted to a sole proprietor (FOP) account through the WayForPay payment system. Agree the amount with us on Telegram, then pay via the link.",
    payBtn: "Pay any amount",
    freeBadge: "Free",
    freeTitle: "Free options",
    free: [
      {
        icon: Users,
        title: "Running club or sports organization page",
        text: "Every running club, sports organization or initiative can create its own page on Fartlek for free.",
        items: ["club or organization name and description", "logo or photo", "contact details", "links to the website and social media"],
        cta: isOrganizer ? "Organizer dashboard" : "Create a page",
        to: isOrganizer ? "/organizer" : "/auth?role=organizer",
      },
      {
        icon: CalendarDays,
        title: "Free calendar listing",
        text: "Organizers can add sports events to the Fartlek calendar themselves, free of charge.",
        items: ["event name, date and venue", "key information about the event", "distances and other details", "link to external registration"],
        cta: "Open the calendar",
        to: "/calendar",
      },
    ],
    freeNote: "A free calendar listing does not include promotional posts on social media or separate advertising.",
    paidBadge: "Paid services",
    paidTitle: "Paid services",
    priceLabel: "Price",
    slotPrice: "equal to the most expensive adult entry",
    slotPriceNote: "at your race",
    adTitle: "Full promotional placement of a race",
    adText: "Full promotional placement presents your race across all of Fartlek's main channels.",
    adSiteTitle: "Fartlek website",
    adSite: ["a dedicated race page with a description and key information", "placement in the catalog of starts", "listing in the sports events calendar", "display on the interactive map", "link to the official registration"],
    adSocialTitle: "Fartlek social media",
    adSocial: ["Telegram — a promotional post for the running audience", "Facebook — a post about the race", "Instagram — a visual presentation of the race"],
    regTitle: "Race registration through Fartlek",
    regText: "Fartlek creates a race page on the platform where participants can read the terms, choose an available start package and register right on the site.",
    regIncludes: "The service includes",
    reg: ["creating the race page", "setting up participant registration", "publishing distances and start packages", "accepting registrations through the Fartlek platform", "full promotional placement on the site, Telegram, Facebook and Instagram"],
    includedTitle: "Promotion is already included in the registration price",
    includedText: "If you run participant registration through the Fartlek platform, full promotional placement of your race across all our channels is already included in the price.",
    includedStrong: "You pay once — and get both registration and promotion!",
    includedNote: "If an organizer orders both promotion and registration through Fartlek, the services are not charged separately. The total stays equal to the price of the most expensive adult entry.",
    tgTitle: "Additional promotional post on Telegram",
    tgPrice: "300 UAH",
    tgPriceNote: "per additional post",
    tgText: "For races already listed on Fartlek you can order additional promotional posts in the Telegram channel. This brings attention back to the race and reminds people about registration.",
    tg: ["registration opening", "start package price change", "registration closing or limited places", "the race date approaching", "other important news and updates"],
    exampleTitle: "Sample calculation",
    exampleSub: "If the most expensive adult entry at your race costs 800 UAH:",
    exampleHead: ["Service", "Price"],
    example: [
      ["Full promotional placement", "800 UAH"],
      ["Registration through Fartlek with promotion", "800 UAH"],
      ["Additional Telegram post", "300 UAH"],
    ],
    foreverTitle: "Placement with no time limit",
    foreverText: "Race information stays on the Fartlek website with no time limit. The race page remains available after the event ends, which helps preserve the history of sports events and build a race archive.",
    whyTitle: "Why work with Fartlek?",
    why: ["attract new participants from different cities of Ukraine", "get extra reach among your target audience", "raise awareness of your sports event", "promote the race beyond your own social media", "remind potential participants about registration", "build a lasting audience for future races"],
    whySlogan: "One race — several channels to reach the running audience",
    benefitsTitle: "Tools for registration on the platform",
    benefitsSub: "Everything an organizer needs — no more spreadsheets and manual lists",
    howTitle: "How it works",
    howSub: "From sign-up to the results protocol — in 5 steps",
    steps: [
      { icon: ClipboardList, title: "Sign up as an organizer", text: "Create an account and your organizer or club profile — it's free." },
      { icon: CalendarDays, title: "Create the event and distances", text: "Name, date, city, distances, pricing, participant limit and course photos." },
      { icon: QrCode, title: "Share the link", text: "The link and event page are ready for social media, chats and posters." },
      { icon: CreditCard, title: "Collect registrations and payments", text: "Participants register and pay by card. You see statuses in real time." },
      { icon: Trophy, title: "Publish results", text: "Timing import, category rankings, DNS/DNF, finisher certificates and bib numbers." },
    ],
    benefits: [
      { icon: CreditCard, title: "Registration & payments", text: "Online card payments (LiqPay, WayForPay), promo codes, slot limits, automatic payment statuses." },
      { icon: Users, title: "Participants under control", text: "Participant lists, XLSX export, bib numbers, participant consents, groups and categories." },
      { icon: Trophy, title: "Results & awards", text: "Results protocol, category rankings, DNS/DNF, finisher certificates, digital bib numbers." },
      { icon: MessageSquare, title: "Talk to participants", text: "Event chat, email campaigns, payment reminders, changes and cancellations — all from the dashboard." },
      { icon: Truck, title: "Start package delivery", text: "Participants pick their own Nova Poshta branch — you see every participant's delivery address." },
      { icon: Route, title: "Courses & GPX", text: "Upload GPX tracks and course photos — participants see the route and distance profile in advance." },
      { icon: BadgeCheck, title: "Registration status with source", text: "Mark whether registration is open, with a source link and check date — participants trust verified data." },
      { icon: BarChart3, title: "Event analytics", text: "Page views, registrations, who is online — see how preparations are going." },
      { icon: ShieldCheck, title: "Bot protection", text: "Cloudflare Turnstile, data validation and disposable-email blocking — a clean participant list." },
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "How much does it cost?", a: "A club or organization page and a calendar listing are free. Full promotional placement, or registration through Fartlek with promotion included, costs the same as the most expensive adult entry at your race. An additional Telegram post is 300 UAH; other sports-related advertising in the Telegram channel is 1000 UAH. Payment goes to a sole proprietor account via WayForPay." },
      { q: "Do I pay separately for promotion if registration runs through Fartlek?", a: "No. Full promotional placement is already included in the registration price — you pay once." },
      { q: "Can I run an event without official timing?", a: "Yes. Registration, payments, participant lists and bib numbers work without official timing — results can be added later or not at all." },
      { q: "Can I edit an event after publishing?", a: "Anytime. Changes and cancellations are shown to participants, and you can send an email campaign about important updates." },
      { q: "How do participants pay?", a: "By card via LiqPay or WayForPay. Payment status updates automatically and is visible in the participant list, exportable to XLSX." },
      { q: "Can I co-organize with others?", a: "Yes, you can add co-organizers to any event — they get access to participants and settings." },
    ],
    finalTitle: "Order a service",
    finalLead: "You organize the race — Fartlek helps you find participants!",
    finalSub: "To add a club or organization, list an event in the calendar for free, order promotion or set up registration on Fartlek — message us on Telegram.",
    tgContact: "Telegram contact",
    contactBtn: "Other contacts",
    tagline: "Fartlek — helping sports events find their participants.",
  };

  const CheckList = ({ items }: { items: string[] }) => (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Check className="h-3 w-3 text-primary" strokeWidth={3} />
          </span>
          <span className="min-w-0 text-sm text-foreground/90">{item}</span>
        </li>
      ))}
    </ul>
  );

  const PriceBox = ({ value, note }: { value: string; note: string }) => (
    <div className="rounded-xl border border-primary/25 bg-primary/10 p-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.priceLabel}</div>
      <div className="mt-1 font-display text-2xl sm:text-3xl font-bold leading-tight text-gradient">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{note}</div>
    </div>
  );

  const outlineBtn = "text-base border-border bg-secondary/40 text-foreground hover:bg-secondary hover:text-secondary-foreground";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-hero-soft">
          <div className="container relative py-16 sm:py-24">
            <div className="mb-1 flex flex-col items-start gap-3">
              <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> {t.back}
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-3.5 w-3.5" /> {t.badge}
              </span>
            </div>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-4xl leading-tight">
              {t.h1a}<br className="hidden sm:block" /> <span className="text-gradient">{t.h1b}</span>
            </h1>
            <p className="mt-5 text-xl font-semibold">{t.lead}</p>
            <p className="mt-3 text-lg text-muted-foreground">{t.sub}</p>
            <p className="mt-3 text-muted-foreground">{t.sub2}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="text-base">
                <a href={TELEGRAM_CONTACT_URL} target="_blank" rel="noopener noreferrer">
                  <Send className="h-4 w-4" /> {t.ctaOrder}
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className={outlineBtn}>
                <a href="#services">{t.ctaServices}</a>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">{t.since}</p>
          </div>
        </section>

        {/* Audience */}
        <section className="container py-12 sm:py-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.audienceTitle}</h2>
          <p className="mt-2 text-muted-foreground">{t.audienceSub}</p>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {t.audience.map((a) => (
              <div key={a.l} className="rounded-2xl border border-border bg-card p-5">
                <div className="font-display text-3xl sm:text-4xl font-bold text-gradient">{a.v}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {a.href ? (
                    <a href={a.href} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline decoration-primary/60 underline-offset-4 hover:text-primary">{a.l}</a>
                  ) : a.l}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 rounded-2xl border border-primary/25 bg-primary/10 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6 sm:p-6">
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-gradient">{t.searchValue}</div>
              <div className="mt-1 text-sm text-muted-foreground">{t.searchLabel}</div>
            </div>
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold leading-snug"><Search className="h-5 w-5 shrink-0 text-primary" /> {t.searchTitle}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t.searchText}</p>
            </div>
          </div>
        </section>

        {/* Free */}
        <section className="bg-secondary/50 border-y border-border/60 py-16 sm:py-20">
          <div className="container">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <Gift className="h-3.5 w-3.5" /> {t.freeBadge}
            </span>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.freeTitle}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {t.free.map((f) => (
                <div key={f.title} className="flex flex-col rounded-2xl border border-border bg-card p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold leading-snug">{f.title}</h3>
                  <p className="mt-2 mb-4 text-sm text-muted-foreground leading-relaxed">{f.text}</p>
                  <CheckList items={f.items} />
                  <div className="mt-6 pt-1">
                    <Button asChild variant="outline" size="sm">
                      <Link to={f.to}>{f.cta} <ArrowRight className="h-4 w-4" /></Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-muted-foreground">{t.freeNote}</p>
          </div>
        </section>

        {/* Paid */}
        <section id="services" className="container scroll-mt-24 py-16 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
            <Megaphone className="h-3.5 w-3.5" /> {t.paidBadge}
          </span>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.paidTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t.since}</p>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-xl font-bold leading-snug">{t.adTitle}</h3>
              <PriceBox value={t.slotPrice} note={t.slotPriceNote} />
              <p className="text-sm text-muted-foreground leading-relaxed">{t.adText}</p>
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Globe className="h-4 w-4 text-primary" /> {t.adSiteTitle}</div>
                <CheckList items={t.adSite} />
              </div>
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Share2 className="h-4 w-4 text-primary" /> {t.adSocialTitle}</div>
                <CheckList items={t.adSocial} />
              </div>
            </div>

            <div className="flex flex-col gap-5 rounded-2xl border border-primary/40 bg-card p-6 shadow-elevated">
              <h3 className="font-display text-xl font-bold leading-snug">{t.regTitle}</h3>
              <PriceBox value={t.slotPrice} note={t.slotPriceNote} />
              <p className="text-sm text-muted-foreground leading-relaxed">{t.regText}</p>
              <div>
                <div className="mb-3 text-sm font-semibold">{t.regIncludes}:</div>
                <CheckList items={t.reg} />
              </div>
            </div>
          </div>

          <div className="panel-brand relative mt-4 overflow-hidden rounded-2xl p-6 sm:p-8">
            <div className="glow-soft pointer-events-none absolute inset-0" aria-hidden />
            <div className="relative">
              <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight">{t.includedTitle}</h3>
              <p className="mt-3 text-muted-foreground">{t.includedText}</p>
              <p className="mt-3 text-lg font-bold text-gradient">{t.includedStrong}</p>
              <p className="mt-3 text-sm text-muted-foreground">{t.includedNote}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-5 rounded-2xl border border-border bg-card p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
            <div className="flex flex-col gap-5">
              <h3 className="font-display text-xl font-bold leading-snug">{t.tgTitle}</h3>
              <PriceBox value={t.tgPrice} note={t.tgPriceNote} />
              <p className="text-sm text-muted-foreground leading-relaxed">{t.tgText}</p>
            </div>
            <div className="lg:pt-1">
              <CheckList items={t.tg} />
            </div>
          </div>

          <div className="mt-4 grid gap-5 rounded-2xl border border-border bg-card p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
            <div className="flex flex-col gap-5">
              <h3 className="font-display text-xl font-bold leading-snug">{t.otherAdTitle}</h3>
              <PriceBox value={t.otherAdPrice} note={t.otherAdPriceNote} />
              <p className="text-sm text-muted-foreground leading-relaxed">{t.otherAdText}</p>
            </div>
            <div className="flex flex-col gap-4 lg:pt-1">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.otherAdOnly}</div>
                <div className="mt-1 font-display text-lg font-bold">{t.otherAdSports}</div>
                <p className="mt-1 text-sm text-muted-foreground">({t.otherAdExamples})</p>
              </div>
              <div>
                <Button asChild>
                  <a href={PAY_AD_SERVICES_URL} target="_blank" rel="noopener noreferrer">
                    <CreditCard className="h-4 w-4" /> {t.otherAdPay}
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <div id="payment" className="mt-4 grid scroll-mt-24 gap-5 rounded-2xl border border-primary/40 bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold leading-snug"><Wallet className="h-5 w-5 shrink-0 text-primary" /> {t.payTitle}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t.payText}</p>
            </div>
            <Button asChild size="lg" className="text-base">
              <a href={PAY_ANY_AMOUNT_URL} target="_blank" rel="noopener noreferrer">
                <CreditCard className="h-4 w-4" /> {t.payBtn}
              </a>
            </Button>
          </div>
        </section>

        {/* Example + no time limit */}
        <section className="bg-secondary/50 border-y border-border/60 py-16 sm:py-20">
          <div className="container grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <Calculator className="h-5 w-5 text-primary" />
              </div>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight">{t.exampleTitle}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{t.exampleSub}</p>
              <table className="mt-5 w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="py-2 pr-3 font-semibold">{t.exampleHead[0]}</th>
                    <th className="py-2 text-right font-semibold">{t.exampleHead[1]}</th>
                  </tr>
                </thead>
                <tbody>
                  {t.example.map(([name, price]) => (
                    <tr key={name} className="border-b border-border/60 last:border-0">
                      <td className="py-3 pr-3">{name}</td>
                      <td className="py-3 text-right font-display font-bold whitespace-nowrap">{price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <InfinityIcon className="h-5 w-5 text-primary" />
              </div>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight">{t.foreverTitle}</h2>
              <p className="mt-3 text-muted-foreground leading-relaxed">{t.foreverText}</p>
            </div>
          </div>
        </section>

        {/* Why */}
        <section className="container py-16 sm:py-20">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.whyTitle}</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.why.map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                </span>
                <span className="min-w-0 text-sm text-foreground/90">{item}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-gradient">{t.whySlogan}</p>
        </section>

        {/* Platform tools */}
        <section className="bg-secondary/50 border-y border-border/60 py-16 sm:py-20">
          <div className="container">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.benefitsTitle}</h2>
            <p className="mt-2 text-muted-foreground">{t.benefitsSub}</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {t.benefits.map((b) => (
                <div key={b.title} className="rounded-2xl border border-border bg-card p-6 transition-bounce hover:-translate-y-1 hover:shadow-elevated">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                    <b.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold">{b.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{b.text}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-16 font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.howTitle}</h2>
            <p className="mt-2 text-muted-foreground">{t.howSub}</p>
            <ol className="mt-10 grid gap-4 md:grid-cols-5">
              {t.steps.map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border border-border bg-card p-5">
                  <span className="font-display text-4xl font-bold text-primary/80">{i + 1}</span>
                  <div className="mt-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <s.icon className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold leading-snug">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className="container py-16 sm:py-20">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.faqTitle}</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {t.faq.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-border bg-card p-5">
                <summary className="flex cursor-pointer items-center justify-between gap-3 font-semibold">
                  <span className="flex items-start gap-2.5">
                    <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {f.q}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-base group-open:rotate-90" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Order */}
        <section id="order" className="container scroll-mt-24 pb-20">
          <div className="panel-brand relative overflow-hidden rounded-3xl p-8 sm:p-12 text-center">
            <div className="glow-soft pointer-events-none absolute inset-0" aria-hidden />
            <div className="relative">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{t.finalTitle}</h2>
              <p className="mt-3 text-lg font-semibold">{t.finalLead}</p>
              <p className="mx-auto mt-3 text-muted-foreground">{t.finalSub}</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" className="text-base">
                  <a href={TELEGRAM_CONTACT_URL} target="_blank" rel="noopener noreferrer">
                    <Send className="h-4 w-4" /> {t.ctaOrder}
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline" className={outlineBtn}>
                  <Link to="/contacts">{t.contactBtn}</Link>
                </Button>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                {t.tgContact}:{" "}
                <a href={TELEGRAM_CONTACT_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground underline underline-offset-4">{TELEGRAM_CONTACT_HANDLE}</a>
                {" "}· info@fartlek.com.ua · +38 097 252 05 51
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{t.tagline}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ForOrganizers;
