import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND_LOGO_DOWNLOAD_NAME, BRAND_LOGO_FULL, BRAND_LOGO_SMALL } from "@/lib/brand-logo";

export function GoLogoCard({ lang }: { lang: "uk" | "en" }) {
  const uk = lang === "uk";
  return (
    <section className="mb-8 flex flex-col items-center gap-5 rounded-xl border border-border bg-card p-5 text-center sm:flex-row sm:text-left">
      <img
        src={BRAND_LOGO_SMALL}
        alt={uk ? "Офіційний логотип ГО «Бігова спільнота Фартлек»" : "Official logo of the NGO Fartlek Running Community"}
        width={128}
        height={128}
        className="h-32 w-32 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">{uk ? "Офіційний логотип ГО «Бігова спільнота Фартлек»" : "Official logo of the NGO Fartlek Running Community"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {uk
            ? "Партнери можуть завантажити логотип для афіш, сайтів і спільних матеріалів. Просимо не змінювати його кольори та пропорції."
            : "Partners can download the logo for posters, websites and joint materials. Please keep its colours and proportions unchanged."}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <a href={BRAND_LOGO_FULL} download={BRAND_LOGO_DOWNLOAD_NAME}>
            <Download className="h-4 w-4" />
            {uk ? "Завантажити логотип (PNG)" : "Download logo (PNG)"}
          </a>
        </Button>
      </div>
    </section>
  );
}
