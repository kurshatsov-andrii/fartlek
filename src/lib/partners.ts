import sisLogo from "@/assets/partners/sis.jpg.asset.json";
import strahovkiLogo from "@/assets/partners/strahovki.jpg.asset.json";
import fitlineLogo from "@/assets/partners/fitline.jpg.asset.json";
import amazfitLogo from "@/assets/partners/amazfit-logo.jpg.asset.json";
import { SIS_PARTNER } from "@/lib/sis-partner";
import { INSURANCE_PARTNER } from "@/lib/insurance-partner";

type L = { uk: string; en: string };
export type Partner = {
  slug: "sis" | "strahovki" | "fitline" | "amazfit";
  name: L; tagline: L; short: L; about: L[];
  logo: string; url: string; promo?: L;
};

export const PARTNERS: Partner[] = [
  {
    slug: "sis", logo: sisLogo.url, url: SIS_PARTNER.url,
    name: { uk: "SiS — Science in Sport", en: "SiS — Science in Sport" },
    tagline: { uk: "Харчування та гідратація для бігунів і спортсменів", en: "Nutrition and hydration for runners and athletes" },
    short: { uk: "Гелі, ізотоніки та батончики для тренувань і стартів.", en: "Gels, electrolyte drinks and bars for training and races." },
    about: [
      { uk: "SiS (Science in Sport) — британський бренд спортивного харчування, яким користуються професійні атлети та аматори по всьому світу.", en: "SiS (Science in Sport) is a British sports nutrition brand used by professional and amateur athletes worldwide." },
      { uk: "Енергетичні гелі, ізотонічні напої, електроліти та відновлювальні продукти допомагають підтримувати сили на довгих дистанціях і швидше відновлюватися після стартів.", en: "Energy gels, isotonic drinks, electrolytes and recovery products help you keep going over long distances and recover faster after races." },
    ],
    promo: { uk: `Знижка ${SIS_PARTNER.discountPercent}% за промокодом «${SIS_PARTNER.promoCode}»`, en: `${SIS_PARTNER.discountPercent}% off with promo code "${SIS_PARTNER.promoCode}"` },
  },
  {
    slug: "strahovki", logo: strahovkiLogo.url, url: INSURANCE_PARTNER.sportsUrl,
    name: { uk: "Сервіс Страховки", en: "Strahovki service" },
    tagline: { uk: "Спортивне страхування", en: "Sports insurance" },
    short: { uk: "Страховий захист для учасників тренувань і спортивних заходів.", en: "Insurance cover for training sessions and sports events." },
    about: [
      { uk: "Сервіс Страховки допомагає оформити спортивне страхування онлайн — для тренувань, забігів, трейлів і змагань.", en: "Strahovki helps you buy sports insurance online — for training, road races, trails and competitions." },
      { uk: "Багато організаторів вимагають поліс для участі у старті. Його можна оформити за кілька хвилин і отримати на пошту.", en: "Many organisers require a policy to take part in a race. You can get one in a few minutes and receive it by email." },
    ],
  },
  {
    slug: "fitline", logo: fitlineLogo.url, url: "https://www.fitline.com/",
    name: { uk: "FitLine", en: "FitLine" },
    tagline: { uk: "Спортивне харчування для активного способу життя", en: "Sports nutrition for an active lifestyle" },
    short: { uk: "Добавки для енергії, витривалості та відновлення.", en: "Supplements for energy, endurance and recovery." },
    about: [
      { uk: "FitLine — продукти спортивного харчування для людей, які ведуть активний спосіб життя, тренуються та беруть участь у змаганнях.", en: "FitLine makes sports nutrition products for people who lead an active lifestyle, train and compete." },
      { uk: "Лінійка допомагає підтримувати енергію під час навантажень і відновлення після них.", en: "The range helps maintain energy during exercise and supports recovery afterwards." },
    ],
  },
  {
    slug: "amazfit", logo: amazfitLogo.url, url: "https://www.instagram.com/amazfit.ukraine/",
    name: { uk: "AMAZFIT", en: "AMAZFIT" },
    tagline: { uk: "Спортивні смартгодинники для бігу, плавання, велоспорту та триатлону", en: "Sports smartwatches for running, swimming, cycling and triathlon" },
    short: { uk: "Смартгодинники для тренувань, активності та показників фізичної форми.", en: "Smartwatches for training, activity and fitness tracking." },
    about: [
      { uk: "Amazfit — технології для тих, хто любить спорт і рух. Біг, плавання, велосипед, триатлон: для кожного тренування важливо контролювати свої результати, відстежувати навантаження та аналізувати прогрес.", en: "Amazfit is technology for people who love sport and movement. Running, swimming, cycling, triathlon: in every session it matters to track your results, monitor the load and analyse your progress." },
      { uk: "Смартгодинники Amazfit допомагають спортсменам стежити за тренуваннями, активністю та основними показниками фізичної форми.", en: "Amazfit smartwatches help athletes keep an eye on workouts, activity and the key measures of physical fitness." },
      { uk: "Для кого Amazfit: 🏃 бігуни — контроль дистанції, темпу та тренувань; 🏊 плавці — відстеження плавальних тренувань; 🚴 велосипедисти — спортивні показники та активність; 🏅 триатлети — пристрої для різних видів спортивної активності.", en: "Who Amazfit is for: 🏃 runners — distance, pace and workout tracking; 🏊 swimmers — swim session tracking; 🚴 cyclists — sports metrics and activity; 🏅 triathletes — devices for several kinds of athletic activity." },
      { uk: "Обирайте годинник відповідно до своїх спортивних цілей та знайомтеся з лінійкою Amazfit.", en: "Choose a watch that fits your sporting goals and explore the Amazfit range." },
      { uk: "Amazfit × Фартлек — технології для нових спортивних досягнень!", en: "Amazfit × Fartlek — technology for new sporting achievements!" },
    ],
  },
];

export const getPartner = (slug: string) => PARTNERS.find((p) => p.slug === slug);
