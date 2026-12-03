import { Link } from "@/lib/router-compat";
import { Sparkles, MessagesSquare, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { useApp } from "@/contexts/AppContext";
import { VideoTutorialSection } from "@/components/VideoTutorialSection";

export default function Guide() {
  const { lang } = useApp();
  const uk = lang === "uk";
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO
        title={uk ? "Гайд — Як користуватися платформою Фартлек" : "Guide — How to use the Fartlek platform"}
        description={uk ? "Відео-гайд Фартлек: як знайти забіг, зареєструватися (себе або дитину), оплатити участь та отримати QR-квиток." : "Fartlek video guide: how to find a race, register yourself or a child, pay and get a QR ticket."}
        canonical="/guide"
      />
      <Header />

      <main>
        <section className="container pt-12 sm:pt-16 pb-4 text-center max-w-3xl">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary">
            {uk ? "Гайд" : "Guide"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {uk ? "Як користуватися " : "How to use the "}<span className="text-gradient">{uk ? "платформою" : "platform"}</span>
          </h1>
          <p className="mt-3 text-muted-foreground">
            {uk ? "Коротке відео-знайомство: як знайти забіг, зареєструватися (себе або дитину), оплатити та отримати QR-квиток." : "A short video intro: how to find a race, register yourself or a child, pay and get a QR ticket."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <Link to="/features" className="text-primary font-medium hover:underline inline-flex items-center gap-1">
              <Sparkles className="h-4 w-4" /> {uk ? "Усі можливості платформи" : "All platform features"}
            </Link>
            <Link to="/survey" className="text-primary font-medium hover:underline inline-flex items-center gap-1">
              <MessagesSquare className="h-4 w-4" /> {uk ? "Пройти опитування" : "Take the survey"}
            </Link>
            <Link to="/testimonials" className="text-primary font-medium hover:underline inline-flex items-center gap-1">
              <Star className="h-4 w-4" /> {uk ? "Відгуки користувачів" : "User reviews"}
            </Link>
          </div>
        </section>

        <VideoTutorialSection />
      </main>

      <Footer />
    </div>
  );
}
