import { ArrowRight, CalendarDays } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useApp } from "@/contexts/AppContext";
import { KHARKIV_SEASON_ARTICLE as A } from "@/lib/kharkiv-season";

/** Посилання на оглядову статтю сезону Харкова: рядок у тексті або помітна картка. */
export function KharkivSeasonLink({ variant = "card", arrow = false, className = "" }: { variant?: "card" | "inline"; arrow?: boolean; className?: string }) {
  const { lang } = useApp();
  const l = lang === "uk" ? "uk" : "en";
  if (variant === "inline") {
    return <Link to={A.path} className={`font-semibold text-primary hover:underline ${className}`}>{A.short[l]}{arrow ? " →" : ""}</Link>;
  }
  return (
    <Link
      to={A.path}
      className={`group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/60 sm:grid-cols-[auto_minmax(0,1fr)_auto] ${className}`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-hero">
        <CalendarDays className="h-5 w-5 text-primary-foreground" strokeWidth={2.4} />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-foreground">{A.title[l]}</span>
        <span className="block text-sm text-muted-foreground">{A.text[l]}</span>
      </span>
      <span className="col-span-2 inline-flex items-center gap-1 text-sm font-semibold text-primary sm:col-span-1">
        {A.cta[l]} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
