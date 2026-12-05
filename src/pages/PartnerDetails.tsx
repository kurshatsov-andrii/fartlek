import { Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { partnerText, type Partner } from "@/lib/partner-model";

export default function PartnerDetails({ partner: p }: { partner: Partner }) {
  const { lang } = useApp();
  const k = lang === "en" ? "en" : "uk";
  const split = p.brands ? (p.brandsAfter ?? p.about.length) : p.about.length;
  const para = (a: { uk: string; en: string }, i: number) => <p key={i} className="text-muted-foreground mb-3 whitespace-pre-line break-words">{partnerText(a, k)}</p>;
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-10">
        <Link to="/partners" className="text-sm text-muted-foreground hover:text-foreground">{k === "uk" ? "← Усі партнери" : "← All partners"}</Link>
        <div className="mt-6 grid gap-8 md:grid-cols-[280px_1fr] items-start">
          <div className="rounded-xl border border-border bg-card overflow-hidden aspect-square">
            <img src={p.logo} alt={partnerText(p.name, k)} className="h-full w-full object-cover" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 break-words">{partnerText(p.name, k)}</h1>
            <p className="text-lg font-medium text-primary mb-4">{partnerText(p.tagline, k)}</p>
            {p.about.slice(0, split).map(para)}
            {!!p.brands?.length && <ul className="mb-3 grid grid-cols-2 gap-x-6 gap-y-1 text-muted-foreground sm:grid-cols-3">{p.brands.map((b, i) => <li key={i}>{partnerText(b, k)}</li>)}</ul>}
            {p.about.slice(split).map(para)}
            {p.promo && partnerText(p.promo, k) && <p className="my-4 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 font-semibold">{partnerText(p.promo, k)}</p>}
            <Button asChild className="mt-2">
              <a href={p.url} target="_blank" rel="noopener sponsored">{k === "uk" ? "Перейти на сайт партнера" : "Visit partner website"}</a>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
