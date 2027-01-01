import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";

import { SEASON_YEARS } from "@/lib/season";

// Upcoming listings offer only the current and later seasons; past years live in "Completed".
export const YEAR_OPTIONS = SEASON_YEARS;

export const matchesYear = (date: string | null | undefined, year: string) =>
  year === "all" || (date ?? "").startsWith(year);

export function YearFilterButtons({
  value,
  onChange,
  lang: langProp,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  lang?: string;
  className?: string;
}) {
  const { lang: ctxLang } = useApp();
  const lang = langProp ?? ctxLang;
  // A single season needs no choice: the listing already shows exactly that year.
  if (YEAR_OPTIONS.length < 2) return null;
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-sm text-muted-foreground mr-1">{lang === "uk" ? "Рік:" : "Year:"}</span>
      {YEAR_OPTIONS.map((y) => (
        <Button key={y} size="sm" variant={value === y ? "default" : "outline"} onClick={() => onChange(value === y ? "all" : y)}>
          {y}
        </Button>
      ))}
    </div>
  );
}
