import sisLogo from "@/assets/partners/sis.jpg.asset.json";
import strahovkiLogo from "@/assets/partners/strahovki.jpg.asset.json";
import fitlineLogo from "@/assets/partners/fitline.jpg.asset.json";
import { SIS_PARTNER } from "@/lib/sis-partner";
import { INSURANCE_PARTNER } from "@/lib/insurance-partner";

type L = { uk: string; en: string };
export type Partner = {
  slug: "sis" | "strahovki" | "fitline";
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
];

export const getPartner = (slug: string) => PARTNERS.find((p) => p.slug === slug);
