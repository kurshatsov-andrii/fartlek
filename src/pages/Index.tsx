import { Header } from "@/components/Header";
import { HomeSearchHero } from "@/components/HomeSearchHero";
import { HomeDirectory } from "@/components/HomeDirectory";
import { EventsSection } from "@/components/EventsSection";
import { CompletedEventsSection } from "@/components/CompletedEventsSection";
import { InsuranceBanner } from "@/components/InsuranceBanner";
import { TelegramCommunity } from "@/components/TelegramCommunity";
import { Footer } from "@/components/Footer";
import { DeferredSection } from "@/components/DeferredSection";
import { SEO } from "@/components/SEO";
import { useApp } from "@/contexts/AppContext";
import { discoverySeo } from "@/lib/discovery-seo";

const Index = () => {
  const { lang } = useApp();
  const seo = discoverySeo("/", lang);
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title={seo.title} description={seo.description} canonical="/" />
      <Header />
      <main className="flex-1">
        <HomeSearchHero />
        <EventsSection />
        <DeferredSection>
          <HomeDirectory />
        </DeferredSection>
        <DeferredSection>
          <TelegramCommunity showBlog />
        </DeferredSection>
        <div className="container py-6 sm:py-8">
          <InsuranceBanner />
        </div>
        <DeferredSection>
          <CompletedEventsSection />
        </DeferredSection>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
