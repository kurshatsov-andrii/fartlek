import { Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import type { Partner } from "@/lib/partners";

export default function PartnerDetails({ partner: p }: { partner: Partner }) {
  const { lang } = useApp();
  const k = lang === "en" ? "en" : "uk";
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-10">
        <Link to="/partners" className="text-sm text-muted-foreground hover:text-foreground">{k === "uk" ? "← Усі партнери" : "← All partners"}</Link>
        <div className="mt-6 grid gap-8 md:grid-cols-[280px_1fr] items-start">
          <div className="rounded-xl border border-border bg-card overflow-hidden aspect-[3/2]">
            <img src={p.logo} alt={p.name[k]} className="h-full w-full object-contain" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{p.name[k]}</h1>
            <p className="text-lg font-medium text-primary mb-4">{p.tagline[k]}</p>
            {p.about.map((a, i) => <p key={i} className="text-muted-foreground mb-3">{a[k]}</p>)}
            {p.promo && <p className="my-4 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 font-semibold">{p.promo[k]}</p>}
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
