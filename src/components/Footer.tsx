import { Link } from "@/lib/router-compat";
import { Activity, Send, MessagesSquare, Music2 } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { platformSinceLine } from "@/lib/platform-since";
import { TELEGRAM_CHANNEL_URL, TELEGRAM_CHAT_URL, TELEGRAM_MUSIC_URL } from "@/lib/social";

export const Footer = () => {
  const { t, lang } = useApp();
  const L = (uk: string, en: string) => (lang === "uk" ? uk : en);
  return (
    <footer className="border-t border-border bg-secondary text-secondary-foreground">
      <div className="container py-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-hero">
            <Activity className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display font-bold">{L("Фартлек", "Fartlek")}</div>
            <div className="text-xs text-secondary-foreground/60">{t.footer.tagline}</div>
          </div>
        </div>
        <div className="text-center text-sm text-secondary-foreground/70 space-y-1">
          <div className="font-semibold">{L("ФОП КУРШАЦОВ А. І.", "FOP Kurshatsov A. I.")}</div>
          <a href="tel:+380972520551" className="block hover:text-primary transition-colors">+38 097 252 05 51</a>
          <a href="mailto:info@fartlek.com.ua" className="block hover:text-primary transition-colors">info@fartlek.com.ua</a>
          <div className="flex items-center justify-center gap-3 pt-2">
            <a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/20 px-3 py-1.5 text-xs hover:border-primary hover:text-primary transition-colors">
              <Send className="h-3.5 w-3.5" /> {L("Telegram-канал", "Telegram channel")}
            </a>
            <a href={TELEGRAM_CHAT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/20 px-3 py-1.5 text-xs hover:border-primary hover:text-primary transition-colors">
              <MessagesSquare className="h-3.5 w-3.5" /> {L("Telegram-чат", "Telegram chat")}
            </a>
            <a href={TELEGRAM_MUSIC_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/20 px-3 py-1.5 text-xs hover:border-primary hover:text-primary transition-colors">
              <Music2 className="h-3.5 w-3.5" /> {L("Музика для бігу", "Running music")}
            </a>
          </div>
        </div>
        <div className="text-xs text-secondary-foreground/50 flex flex-col gap-1 text-center md:text-right">
          <div>{platformSinceLine(lang === "uk")}</div>
          <div>© {new Date().getFullYear()} Fartlek. {t.footer.rights}</div>
          <div className="flex flex-wrap gap-3 justify-center md:justify-end">
            <Link to="/about" className="hover:text-primary transition-colors">{L("Про нас", "About")}</Link>
            <Link to="/contacts" className="hover:text-primary transition-colors">{L("Контакти", "Contacts")}</Link>
            <Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link>
            <Link to="/results" className="hover:text-primary transition-colors">{L("Фартлек у цифрах", "Fartlek in numbers")}</Link>
            <Link to="/for-organizers" className="hover:text-primary transition-colors">{L("Організаторам", "For organizers")}</Link>
            <Link to="/privacy" className="hover:text-primary transition-colors">{L("Політика конфіденційності", "Privacy policy")}</Link>
            <Link to="/public-offer" className="hover:text-primary transition-colors">{L("Публічна оферта", "Public offer")}</Link>
            <Link to="/user-agreement" className="hover:text-primary transition-colors">{L("Угода користувача", "User agreement")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
