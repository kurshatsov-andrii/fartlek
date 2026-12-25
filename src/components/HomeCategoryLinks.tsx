import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/i18n";

// Most searched race types lead the list; the rest follow in catalog order.
const LEADING: EventCategory[] = ["marathon", "half_marathon", "trail", "triathlon"];
const ORDERED: EventCategory[] = [...LEADING, ...EVENT_CATEGORIES.filter((c) => !LEADING.includes(c))];

/** Server-rendered entry points to the category pages, shown above completed events. */
export const HomeCategoryLinks = () => {
  const { t, lang } = useApp();
  const uk = lang === "uk";
  return (
    <section className="container py-6 sm:py-8" aria-labelledby="home-categories">
      <h2 id="home-categories" className="font-display text-2xl font-bold md:text-3xl">
        {uk ? "Старти за видами" : "Races by type"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {uk
          ? "Окремі сторінки з усіма стартами виду, фільтрами за містом і місяцем та відповідями на часті запитання."
          : "Dedicated pages with every race of a type, city and month filters, and answers to common questions."}
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {ORDERED.map((c) => (
          <li key={c} className="min-w-0">
            <Link
              to={`/category/${c}`}
              className="group flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-3 sm:px-4 text-sm font-semibold transition-base hover:border-primary hover:text-primary"
            >
              <span className="min-w-0 truncate">{t.categories[c]}</span>
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-primary sm:block transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
