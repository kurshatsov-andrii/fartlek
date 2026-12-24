import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import { Flag, LogOut, User, LayoutDashboard, Ticket, Shield, Mail, Users, Sparkles, Star, Menu, Megaphone, BookOpen, Heart, Bookmark, HelpCircle } from "lucide-react";
import { BRAND_LOGO_SMALL as logoFartlek } from "@/lib/brand-logo";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/hooks/useAuth";
import { useOptionalStartPlanner } from "@/contexts/StartPlannerContext";
import { Bell, GitCompareArrows } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { resolveStarts, plannerAlerts, type StartRef } from "@/lib/start-planner";
import { kyivToday } from "@/lib/calendar-discovery";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Header = () => {
  const { t, lang, setLang } = useApp();
  const L = (uk: string, en: string) => (lang === "en" ? en : uk);
  const { user, isOrganizer, isAdmin, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // Navigation also renders on fallback pages and during provider refreshes.
  const planner = useOptionalStartPlanner() ?? { records: [], comparison: [] };
  const reminderRefs: StartRef[] = planner.records.filter(r => r.reminder_days !== null || r.notify_registration || r.notify_date_change).map(r => ({ source: r.source as StartRef['source'], id: r.target_id }));
  const reminderQuery = useQuery({ queryKey: ['header-reminders', user?.id, reminderRefs, planner.records.map(r=>[r.reminder_days,r.notify_registration,r.notify_date_change,r.known_date,r.known_registration])], enabled: !!user && reminderRefs.length > 0, queryFn: () => resolveStarts(reminderRefs) });
  const dueCount = user && reminderRefs.length ? (reminderQuery.data ?? []).filter(i => plannerAlerts(i, planner.records.find(r=>r.source===i.source&&r.target_id===i.id), kyivToday()).length > 0).length : 0;

  const handleEventsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === "/") {
      const el = document.getElementById("events");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    navigate("/#events");
    setTimeout(() => {
      const el = document.getElementById("events");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg">
      <div className="container grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 px-3 sm:flex sm:justify-between sm:gap-3 sm:px-6 sm:py-1.5 xl:min-h-16 xl:py-0">
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <img src={logoFartlek} alt="Фартлек" className="h-8 w-8 sm:h-10 sm:w-10 rounded-full object-cover shadow-glow transition-bounce group-hover:scale-110" />
          <span className="hidden sm:inline font-display text-xl font-bold tracking-tight">
            {L("Фартлек", "Fartlek")}
          </span>
        </Link>

        <nav className="nav-row hidden min-w-0 flex-1 flex-wrap items-center justify-center px-2 whitespace-nowrap lg:flex">
          <a href="/#events" onClick={handleEventsClick} className="font-medium text-muted-foreground hover:text-foreground transition-base cursor-pointer">{t.nav.events}</a>
          <Link to="/starts" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Старти", "Starts")}</Link>
          <Link to="/calendar" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Календар", "Calendar")}</Link>
          <Link to="/map" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Мапа", "Map")}</Link>
          <Link to="/clubs" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Клуби", "Clubs")}</Link>
          <Link to="/organizers" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Організатори", "Organizers")}</Link>
          <Link to="/blog" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Блог", "Blog")}</Link>
          <Link to="/tips" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Поради", "Tips")}</Link>
          <Link to="/features" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Можливості", "Features")}</Link>
          <Link to="/about" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Про нас", "About")}</Link>
          <Link to="/testimonials" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Відгуки", "Reviews")}</Link>
          <Link to="/faq" className="font-medium text-muted-foreground hover:text-foreground transition-base">FAQ</Link>

          {isOrganizer ? (
            <Link to="/organizer" className="font-medium text-muted-foreground hover:text-foreground transition-base">{t.nav.dashboard}</Link>
          ) : (
            <Link to="/for-organizers" className="font-semibold text-primary hover:opacity-80 transition-base">{t.nav.organizer}</Link>
          )}
          <Link to="/go" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("ГО", "NGO")}</Link>
          <Link to="/partners" className="font-medium text-muted-foreground hover:text-foreground transition-base">{L("Партнери", "Partners")}</Link>
          <Link to="/contacts" className="font-medium text-muted-foreground hover:text-foreground transition-base">{t.nav.contacts}</Link>
        </nav>

        <nav className="flex lg:hidden min-w-0 flex-1 items-center justify-center gap-1.5 overflow-hidden text-xs sm:text-sm sm:gap-6 [&>a]:text-inherit">
          <Link to="/starts" className="shrink-0 text-xs min-[400px]:text-sm font-medium text-muted-foreground hover:text-foreground transition-base">{L("Старти", "Starts")}</Link>
          <Link to="/calendar" className="shrink-0 text-xs min-[400px]:text-sm font-medium text-muted-foreground hover:text-foreground transition-base">{L("Календар", "Calendar")}</Link>
          <Link to="/map" className="hidden min-[360px]:inline shrink-0 text-xs min-[400px]:text-sm font-medium text-muted-foreground hover:text-foreground transition-base">{L("Мапа", "Map")}</Link>
        </nav>

        <div className="flex shrink-0 items-center gap-0 sm:gap-1.5">
          <Button asChild variant="ghost" size="icon" aria-label="Збережені старти" title="Збережені старти" className={`relative h-8 w-8 sm:h-9 sm:w-9 ${planner.comparison.length > 0 ? 'hidden sm:inline-flex' : ''}`}>
            <Link to="/saved">{dueCount > 0 ? <Bell className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}{dueCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{dueCount}</span>}</Link>
          </Button>
          {planner.comparison.length > 0 && <Button asChild variant="outline" size="sm" className="gap-1 px-2 sm:gap-2 sm:px-3" aria-label="Порівняння стартів"><Link to="/compare"><GitCompareArrows className="h-4 w-4" />{planner.comparison.length}</Link></Button>}
          <Button variant="ghost" size="sm" onClick={() => setLang(lang === "uk" ? "en" : "uk")} aria-label={lang === "uk" ? "Switch to English" : "Перемкнути на українську"} className="h-8 px-1.5 text-xs font-semibold sm:h-9 sm:px-2">
            {lang === "uk" ? "EN" : "UA"}
          </Button>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 sm:ml-1 sm:h-9 sm:w-9 rounded-full bg-primary/10">
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem asChild><Link to="/saved"><Bookmark className="h-4 w-4" />Збережені старти</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/compare"><GitCompareArrows className="h-4 w-4" />Порівняння стартів</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/profile"><User className="h-4 w-4" />{t.nav.profile}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/my-events"><Ticket className="h-4 w-4" />{t.nav.myEvents}</Link></DropdownMenuItem>
                {isOrganizer && (
                  <>
                    <DropdownMenuItem asChild><Link to="/organizer"><LayoutDashboard className="h-4 w-4" />{t.nav.dashboard}</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/clubs/edit"><Users className="h-4 w-4" />Профіль клубу</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/organizers/edit"><Users className="h-4 w-4" />Профіль організатора</Link></DropdownMenuItem>
                  </>
                )}
                {isAdmin && (
                  <DropdownMenuItem asChild><Link to="/admin"><Shield className="h-4 w-4" />Адмін-панель</Link></DropdownMenuItem>
                )}
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/organizers"><Users className="h-4 w-4" />{L("Організатори", "Organizers")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/go"><Flag className="h-4 w-4" />{L("ГО", "NGO")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/partners"><Heart className="h-4 w-4" />{L("Партнери", "Partners")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/clubs"><Users className="h-4 w-4" />{L("Клуби", "Clubs")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/blog"><BookOpen className="h-4 w-4" />{L("Блог", "Blog")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/tips"><BookOpen className="h-4 w-4" />{L("Поради", "Tips")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/features"><Sparkles className="h-4 w-4" />{L("Можливості", "Features")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/about"><Heart className="h-4 w-4" />{L("Про нас", "About")}</Link></DropdownMenuItem>
                {!isOrganizer && (
                  <DropdownMenuItem asChild className="lg:hidden"><Link to="/for-organizers"><Megaphone className="h-4 w-4" />{t.nav.organizer}</Link></DropdownMenuItem>
                )}
                <DropdownMenuItem asChild><Link to="/testimonials"><Star className="h-4 w-4" />{L("Відгуки", "Reviews")}</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/faq"><HelpCircle className="h-4 w-4" />FAQ</Link></DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden"><Link to="/contacts"><Mail className="h-4 w-4" />{t.nav.contacts}</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}><LogOut className="h-4 w-4" />{t.nav.logout}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button asChild size="sm" className="gap-0 px-2 text-xs sm:px-4 sm:text-sm">
                <Link to="/auth">{t.nav.login}</Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon" aria-label="Меню" className="h-8 w-8 sm:h-9 sm:w-9">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem asChild><a href="/#events" onClick={handleEventsClick}><Ticket className="h-4 w-4" />{t.nav.events}</a></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/clubs"><Users className="h-4 w-4" />{L("Клуби", "Clubs")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/organizers"><Users className="h-4 w-4" />{L("Організатори", "Organizers")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/blog"><BookOpen className="h-4 w-4" />{L("Блог", "Blog")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/tips"><BookOpen className="h-4 w-4" />{L("Поради", "Tips")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/for-organizers" className="text-primary font-semibold"><Megaphone className="h-4 w-4" />{t.nav.organizer}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/features"><Sparkles className="h-4 w-4" />{L("Можливості", "Features")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/about"><Heart className="h-4 w-4" />{L("Про нас", "About")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/testimonials"><Star className="h-4 w-4" />{L("Відгуки", "Reviews")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/faq"><HelpCircle className="h-4 w-4" />FAQ</Link></DropdownMenuItem>

                  <DropdownMenuItem asChild><Link to="/go"><Flag className="h-4 w-4" />{L("ГО", "NGO")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/partners"><Heart className="h-4 w-4" />{L("Партнери", "Partners")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/contacts"><Mail className="h-4 w-4" />{t.nav.contacts}</Link></DropdownMenuItem>

                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
