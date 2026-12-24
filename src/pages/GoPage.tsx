import { Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { GoBody } from "@/components/GoBody";
import { GoLogoCard } from "@/components/GoLogoCard";
import { useApp } from "@/contexts/AppContext";
import { GO_MAIN_SLUG, goText, type GoPage as GoPageRecord } from "@/lib/go-page-model";

export default function GoPage({ page, pages }: { page: GoPageRecord; pages: GoPageRecord[] }) {
  const { lang } = useApp();
  const k = lang === "en" ? "en" : "uk";
  const isMain = page.slug === GO_MAIN_SLUG;
  const main = pages.find((p) => p.slug === GO_MAIN_SLUG);
  const sections = pages.filter((p) => p.slug !== GO_MAIN_SLUG);
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="container flex-1 py-10">
        {!isMain && <Link to="/go" className="text-sm text-muted-foreground hover:text-foreground">← {main ? goText(main.title, k) : (k === "uk" ? "ГО" : "NGO")}</Link>}
        <h1 className={`text-3xl md:text-4xl font-bold mb-3 break-words ${isMain ? "" : "mt-6"}`}>{goText(page.title, k)}</h1>
        {goText(page.lead, k) && <p className="text-lg font-medium text-primary mb-6">{goText(page.lead, k)}</p>}
        {isMain ? (
          <nav aria-label={k === "uk" ? "Зміст розділу" : "Section contents"} className="mb-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{k === "uk" ? "Зміст" : "Contents"}</h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sections.map((s, i) => (
                <li key={s.slug}>
                  <Link to="/go/$slug" params={{ slug: s.slug }} className="group flex h-full gap-4 rounded-xl border border-border bg-card p-5 transition-base hover:border-primary/60">
                    <span className="font-display text-2xl font-bold text-primary">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block text-lg font-semibold group-hover:text-primary transition-base">{goText(s.nav, k) || goText(s.title, k)}</span>
                      <span className="block text-sm text-muted-foreground">{goText(s.title, k)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <nav aria-label={k === "uk" ? "Сторінки розділу" : "Section pages"} className="mb-8 flex flex-wrap gap-2">
            {sections.map((s) => s.slug === page.slug
              ? <span key={s.slug} aria-current="page" className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">{goText(s.nav, k) || goText(s.title, k)}</span>
              : <Link key={s.slug} to="/go/$slug" params={{ slug: s.slug }} className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground transition-base hover:border-primary/60 hover:text-foreground">{goText(s.nav, k) || goText(s.title, k)}</Link>)}
          </nav>
        )}
        {(isMain || page.slug === "partnery") && <GoLogoCard lang={k} />}
        <GoBody text={goText(page.body, k)} />
        <Button asChild className="mt-4"><Link to="/contacts">{k === "uk" ? "Зв'язатися з нами" : "Contact us"}</Link></Button>
      </main>
      <Footer />
    </div>
  );
}
