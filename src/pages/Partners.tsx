import { Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useApp } from "@/contexts/AppContext";
import { partnerText, type Partner } from "@/lib/partner-model";

export default function Partners({ partners }: { partners: Partner[] }) {
  const { lang } = useApp();
  const k = lang === "en" ? "en" : "uk";
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-10">
        <h1 className="text-3xl md:text-4xl font-bold mb-3">{k === "uk" ? "Партнери Фартлек" : "Fartlek partners"}</h1>
        <p className="text-muted-foreground mb-8">{k === "uk" ? "Компанії, які підтримують бігову спільноту та допомагають учасникам готуватися до стартів." : "Companies that support the running community and help runners prepare for races."}</p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <article key={p.slug} className="rounded-xl border border-border bg-card p-6 flex flex-col">
              <Link to="/partners/$slug" params={{ slug: p.slug }} className="block rounded-lg bg-background overflow-hidden mb-4 aspect-square">
                <img src={p.logo} alt={partnerText(p.name, k)} className="h-full w-full object-cover" loading="lazy" />
              </Link>
              <h2 className="text-xl font-semibold mb-1">
                <Link to="/partners/$slug" params={{ slug: p.slug }} className="hover:text-primary transition-base">{partnerText(p.name, k)}</Link>
              </h2>
              <p className="text-sm font-medium text-primary mb-2">{partnerText(p.tagline, k)}</p>
              <p className="text-sm text-muted-foreground flex-1">{partnerText(p.short, k)}</p>
              <Link to="/partners/$slug" params={{ slug: p.slug }} className="mt-4 text-sm font-semibold text-primary hover:opacity-80">{k === "uk" ? "Детальніше →" : "Learn more →"}</Link>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
