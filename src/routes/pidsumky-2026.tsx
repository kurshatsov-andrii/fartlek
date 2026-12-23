import { KharkivSeasonLink } from "@/components/KharkivSeasonLink";
import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { useL } from "@/lib/use-l";
import { pageHead } from "@/lib/route-head";
import { getSeoOverride } from "@/lib/page-seo.functions";
import { articleJsonLd, breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/discovery-seo";
import { INSTAGRAM_URL, TELEGRAM_CHANNEL_URL } from "@/lib/social";
import cover from "@/assets/fartlek-pidsumky-2026.jpg.asset.json";

const PATH = "/pidsumky-2026";
const TITLE = "Фартлек — підсумки 2026 року";
const TITLE_EN = "Fartlek — 2026 in review";
const DESCRIPTION = "Підсумки 2026 року бігової спільноти Фартлек: 7 власних забігів у Харкові, Kharkiv Half Marathon, Fartlek Run на 22 км, «Біговий Харків» і запуск платформи реєстрації.";
const DESCRIPTION_EN = "The Fartlek running community's 2026 in review: 7 own races in Kharkiv, Kharkiv Half Marathon, the 22 km Fartlek Run, “Running Kharkiv” and the launch of the registration platform.";
const IMAGE = `${SITE_URL}${cover.url}`;
const PUBLISHED = "2026-12-21";

export const Route = createFileRoute("/pidsumky-2026")({
  loader: async () => ({ override: await getSeoOverride({ data: { path: PATH } }) }),
  head: ({ loaderData }) => ({
    ...pageHead({ title: TITLE, description: DESCRIPTION, path: PATH, image: IMAGE, type: "article", override: loaderData?.override }),
    scripts: [
      jsonLdScript(articleJsonLd({ title: TITLE, description: DESCRIPTION, image: IMAGE, path: PATH, datePublished: PUBLISHED })),
      jsonLdScript(breadcrumbJsonLd([{ name: "Головна", path: "/" }, { name: "Підсумки 2026", path: PATH }])),
    ],
  }),
  component: Review2026Page,
});

const linkClass = "font-semibold text-primary hover:underline";
const ext = (href: string, text: string) => <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{text}</a>;
const post = (slug: string, text: string) => <Link to="/blog/$slug" params={{ slug }} className={linkClass}>{text}</Link>;

function Review2026Page() {
  const L = useL();
  const paragraphs: ReactNode[] = L<ReactNode[]>(
    [
      <>Привіт! На зв'язку бігова спільнота Фартлек! І я — її засновник, Андрій Куршацов.</>,
      <>2026 рік добігає кінця. Час підбити підсумки та згадати, скільки всього ми зробили разом!</>,
      <>Цього року ми провели <strong className="text-foreground">7 власних забігів Фартлек у Харкові</strong> — у знакових та улюблених місцях нашого міста.</>,
      <>Ми бігали на Стрілці, двічі збиралися в Саржиному Яру, один із цих стартів — {post("marafon-nezlamnosti", "Марафон Незламності")}. Були в Центральному парку, на Каскаді, у саду Шевченка та на майдані Свободи.</>,
      <>А ще цього року ми започаткували Kharkiv Run. Стартували біля Оперного театру, бігли велодоріжкою до П'ятихаток і поверталися назад.</>,
      <>Згодом ці пробіжки переросли в наші традиційні <strong className="text-foreground">Fartlek Run — 22 кілометри разом!</strong></>,
      <>Майже кожних вихідних, коли не було офіційних стартів, ми збиралися на спільні пробіжки. І для нових учасників, які вперше долали наші 22 кілометри, ми підготували особливий подарунок — медалі Фартлек!</>,
      <>Адже кожен подоланий кілометр — це маленька перемога, а кожен новий учасник — частина нашої бігової спільноти.</>,
      <>Вперше за п'ять років разом із Денисом Вінніковим та командою Total Run ми організували масштабну бігову подію для Харкова — {post("kharkiv-half-marathon", "Kharkiv Half Marathon")}. Ми провели цей старт у парку Перемоги, об'єднавши бігунів навколо великого спортивного свята!</>,
      <>А ще відбулася важлива для нашого міста подія: Фартлек, Total Run та МК Харків об'єдналися в єдину бігову спільноту — <strong className="text-foreground">«Біговий Харків»</strong>. Адже разом ми можемо набагато більше!</>,
      <>Цього року ми зробили ще один великий крок уперед — створили власну <Link to="/features" className={linkClass}>платформу реєстрації на спортивні змагання Фартлек</Link>.</>,
      <>До речі, всі наші забіги, анонси стартів та спортивні події України ви знайдете в нашому {ext(TELEGRAM_CHANNEL_URL, "Telegram-каналі")}, а фото- та відеозвіти — в {ext(INSTAGRAM_URL, "Instagram")}.</>,
      <>І знаєте, з чого все почалося?</>,
      <><strong className="text-foreground">21 квітня 2026 року</strong> — з відкриття платформи Фартлек.</>,
      <>Саме тоді почалася нова історія, яка об'єднала біг, людей, спортивні події та технології.</>,
      <>Дякую кожному, хто біг із нами, підтримував, допомагав організовувати старти, долучався до спільноти та вірив у Фартлек!</>,
      <>Ми не зупиняємося. Попереду нові маршрути, нові старти, нові проєкти та ще більше спільних кілометрів!</>,
    ],
    [
      <>Hello! This is the Fartlek running community, and I am its founder, Andrii Kurshatsov.</>,
      <>2026 is coming to an end. It is time to look back and remember how much we have done together!</>,
      <>This year we held <strong className="text-foreground">7 Fartlek races of our own in Kharkiv</strong> — in the landmark and best-loved places of our city.</>,
      <>We ran at Strilka and gathered twice in Sarzhyn Yar; one of those races was the {post("marafon-nezlamnosti", "Marathon of Resilience")}. We were in the Central Park, at the Cascade, in Shevchenko Garden and on Freedom Square.</>,
      <>This year we also started Kharkiv Run. We set off from the Opera House, ran along the cycle path to Piatykhatky and came back.</>,
      <>In time those runs grew into our traditional <strong className="text-foreground">Fartlek Run — 22 kilometres together!</strong></>,
      <>Almost every weekend without an official race we met for a group run. And for newcomers who covered our 22 kilometres for the first time we prepared a special gift — Fartlek medals!</>,
      <>Because every kilometre covered is a small victory, and every new participant is part of our running community.</>,
      <>For the first time in five years, together with Denys Vinnikov and the Total Run team, we organised a large-scale running event for Kharkiv — the {post("kharkiv-half-marathon", "Kharkiv Half Marathon")}. We held it in Peremoha Park, bringing runners together around a great festival of sport!</>,
      <>Something else important happened for our city: Fartlek, Total Run and MK Kharkiv united into one running community — <strong className="text-foreground">“Running Kharkiv”</strong>. Together we can do so much more!</>,
      <>This year we took one more big step forward — we built our own <Link to="/features" className={linkClass}>Fartlek registration platform for sports events</Link>.</>,
      <>By the way, all our races, race announcements and sports events across Ukraine are in our {ext(TELEGRAM_CHANNEL_URL, "Telegram channel")}, and photo and video reports are on {ext(INSTAGRAM_URL, "Instagram")}.</>,
      <>And do you know how it all began?</>,
      <><strong className="text-foreground">On 21 April 2026</strong> — with the opening of the Fartlek platform.</>,
      <>That is when a new story began, one that brought together running, people, sports events and technology.</>,
      <>Thank you to everyone who ran with us, supported us, helped organise races, joined the community and believed in Fartlek!</>,
      <>We are not stopping. New routes, new races, new projects and even more kilometres together lie ahead!</>,
    ],
  );
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SEO title={L(TITLE, TITLE_EN)} description={L(DESCRIPTION, DESCRIPTION_EN)} canonical={PATH} image={IMAGE} />
      <Header />
      <main className="container flex-1 py-10">
        <article>
          <Link to="/results" className="text-sm text-muted-foreground hover:text-foreground">← {L("Фартлек у цифрах", "Fartlek in numbers")}</Link>
          <h1 className="mt-6 font-display text-3xl md:text-5xl font-bold break-words">
            {L("ФАРТЛЕК — ", "FARTLEK — ")}<span className="text-gradient">{L("ПІДСУМКИ 2026", "2026 IN REVIEW")}</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {L("Андрій Куршацов, засновник бігової спільноти Фартлек", "Andrii Kurshatsov, founder of the Fartlek running community")} · <time dateTime={PUBLISHED}>{L("21 грудня 2026", "21 December 2026")}</time>
          </p>
          <img
            src={cover.url}
            alt={L("Фартлек, бігова спільнота Харкова — підсумки 2026", "Fartlek, Kharkiv running community — 2026 in review")}
            width={1672}
            height={941}
            fetchPriority="high"
            className="mt-6 w-full h-auto rounded-2xl border border-border"
          />
          <div className="mt-8 space-y-4 text-lg leading-relaxed text-muted-foreground">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <p className="mt-8 font-display text-2xl md:text-3xl font-bold">
            {L("Фартлек — біжимо разом, розвиваємо біговий Харків!", "Fartlek — we run together and grow running Kharkiv!")}
          </p>
          <p className="mt-3 text-lg font-semibold">{L("До зустрічі на старті! 💙💛", "See you at the start! 💙💛")}</p>
        </article>
        <KharkivSeasonLink className="mt-10" />
        <section className="mt-4 rounded-2xl border border-border bg-card p-6 flex flex-wrap gap-3">
          <Link to="/starts" className="rounded-full bg-primary text-primary-foreground px-5 py-2 font-medium">{L("Знайти старт", "Find a race")}</Link>
          <Link to="/results" className="rounded-full border border-border px-5 py-2 font-medium hover:text-primary">{L("Фартлек у цифрах", "Fartlek in numbers")}</Link>
          <Link to="/blog" className="rounded-full border border-border px-5 py-2 font-medium hover:text-primary">{L("Звіти про пробіжки", "Run reports")}</Link>
          <Link to="/about" className="rounded-full border border-border px-5 py-2 font-medium hover:text-primary">{L("Про нас", "About us")}</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
