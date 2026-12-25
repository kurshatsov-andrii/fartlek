import { RegistrationAdminFields, registrationAdminPayload } from "@/components/RegistrationAdminFields";
import { useEffect, useMemo, useState } from "react";
import { PageViews } from "@/components/PageViews";
import { Link } from "@/lib/router-compat";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { calendarQueryOptions } from "@/lib/calendar-query";
import { calendarCity, calendarCityKey, calendarCityOptions, calendarOrganizerKey, calendarOrganizerOptions, calendarDate, calendarDistance, CITY_CALENDARS, matchesCalendarScope, sortCalendarMonths, type CalendarRow, type CalendarScope } from "@/lib/calendar-discovery";
import { discoverySeo, type DiscoveryPath } from "@/lib/discovery-seo";
import { Loader2, Plus, Pencil, Trash2, ExternalLink, ArrowUpDown } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SiSPartnerBanner } from "@/components/SiSPartnerBanner";
import { InsuranceBanner } from "@/components/InsuranceBanner";
import { KharkivSeasonLink } from "@/components/KharkivSeasonLink";
import { DiscoveryFaq } from "@/components/DiscoveryFaq";
import { calendarFaq, seasonSummary } from "@/lib/discovery-faq";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/i18n";
import { toast } from "sonner";
import { translitCity } from "@/lib/translit-city";
import { localizeDistances } from "@/lib/distances-lang";
import { calendarLocation } from "@/lib/calendar-location";
import { StartActions } from "@/components/StartActions";

type Row = CalendarRow & { city: string | null };

// Returns internal path if the URL points to this same site, otherwise null
const internalPath = (url: string): string | null => {
  if (!url) return null;
  try {
    if (url.startsWith("/")) return url;
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    const current = typeof window === "undefined" ? "fartlek.com.ua" : window.location.hostname.replace(/^www\./, "");
    const known = ["fartlek.com.ua", "fartlek.lovable.app", current];
    if (known.includes(host) || host.endsWith("--b87e16a4-d487-48fd-8f66-fbbf2b0ac3dd.lovable.app")) {
      return `${u.pathname}${u.search}${u.hash}` || "/";
    }
    return null;
  } catch {
    return null;
  }
};

const emptyForm = {

  id: "" as string | "",
  title: "",
  event_date: "",
  location: "",
  distances: "",
  organizer_name: "",
  category: "" as string,
  url: "",
  notes: "",
  registration_status: null as string | null,
  registration_opens_on: null as string | null,
  registration_open_until: null as string | null,
  info_source_url: null as string | null,
  info_checked_on: null as string | null,
};

const CITY_EXTRA = new Set<string>(["drohobych", "lviv", "varash", "ivano-frankivsk", "kyiv", "zhytomyr", "odesa", "pustomyty", "khust", "kryvyi-rih"]);

const CalendarPage = ({ scope = "ukraine" }: { scope?: CalendarScope }) => {
  const path = (scope === "ukraine" ? "/calendar" : `/calendar/${scope}`) as DiscoveryPath;
  const cityCal = CITY_CALENDARS.find((c) => c.scope === scope);
  const { data: rows } = useSuspenseQuery(calendarQueryOptions);
  const queryClient = useQueryClient();
  const params = useSearch({ strict: false }) as { year?: string };
  const navigate = useNavigate();
  const { lang, t } = useApp();
  const { isAdmin, isOrganizer, user } = useAuth();
  const canManage = isAdmin || isOrganizer;
  const loading = false;
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [organizerFilter, setOrganizerFilter] = useState<string>("all");
  const yearFilter = params.year ?? "2027";
  const setYearFilter = (year: string) => navigate({ to: path, search: { year } });
  const [sortBy, setSortBy] = useState<"date_asc" | "date_desc" | "title_asc" | "location_asc">("date_asc");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const load = () => queryClient.invalidateQueries({ queryKey: calendarQueryOptions.queryKey });
  const allRows = useMemo(() => rows.filter((r) => matchesCalendarScope(r.location, scope, r.notes)).map((r) => {
    const city = calendarCity(r.location);
    const organizerKey = calendarOrganizerKey(r.organizer_name);
    return lang === "en" ? {
      ...r,
      city,
      organizerKey,
      title: r.title_en?.trim() || r.title,
      location: r.location_en?.trim() || (r.location ? translitCity(r.location).replace(/\boblast\b/gi, "oblast") : null),
      distances: localizeDistances(r.distances, "en"),
      organizer_name: r.organizer_name ? (/[а-яіїєґ]/i.test(r.organizer_name) ? translitCity(r.organizer_name) : r.organizer_name) : r.organizer_name,
    } : { ...r, city, organizerKey };
  }), [rows, scope, lang]);

  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    allRows.forEach((r) => set.add(r.event_date.slice(0, 7)));
    return sortCalendarMonths(set);
  }, [allRows]);

  // Years shown as quick filter chips: 2026 and 2027 are always offered,
  // plus any other year that actually appears in the data (future-proof).
  const yearOptions = useMemo(() => {
    const set = new Set<string>(["2026", "2027"]);
    allRows.forEach((r) => set.add(r.event_date.slice(0, 4)));
    return Array.from(set).sort((a, b) => (a === "2027" ? -1 : b === "2027" ? 1 : b.localeCompare(a)));
  }, [allRows]);

  // City pages default to the season year; when a city has no starts that year
  // but has starts in other years, show them instead of an empty page.
  const effectiveYearFilter = useMemo(() => {
    if (yearFilter === "all") return yearFilter;
    return allRows.some((r) => r.event_date.startsWith(yearFilter)) ? yearFilter : "all";
  }, [allRows, yearFilter]);

  const monthsShown = useMemo(() => {
    if (effectiveYearFilter === "all") return monthOptions;
    return monthOptions.filter((m) => m.startsWith(effectiveYearFilter));
  }, [monthOptions, effectiveYearFilter]);

  // City options come from the calendar records themselves, so the list always
  // matches what is actually published for the selected season.
  const cityOptions = useMemo(() => calendarCityOptions(
    effectiveYearFilter === "all" ? allRows : allRows.filter((r) => r.event_date.startsWith(effectiveYearFilter)),
    lang,
  ), [allRows, effectiveYearFilter, lang]);

  // A city picked in one season drops out with it instead of leaving an empty table.
  const effectiveCityFilter = useMemo(
    () => (cityOptions.some((c) => c.value === cityFilter) ? cityFilter : "all"),
    [cityOptions, cityFilter],
  );

  const organizerOptions = useMemo(() => calendarOrganizerOptions(
    rows.filter((r) => matchesCalendarScope(r.location, scope, r.notes)),
    effectiveYearFilter,
    lang,
  ), [rows, scope, effectiveYearFilter, lang]);
  const effectiveOrganizerFilter = organizerOptions.some((o) => o.value === organizerFilter)
    ? organizerFilter : "all";

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    const list = allRows.filter((r) => {
      if (catFilter !== "all" && r.category !== catFilter) return false;
      if (effectiveYearFilter !== "all" && !r.event_date.startsWith(effectiveYearFilter)) return false;
      if (monthFilter !== "all" && !r.event_date.startsWith(monthFilter)) return false;
      if (effectiveCityFilter !== "all" && calendarCityKey(r.city) !== effectiveCityFilter) return false;
      if (effectiveOrganizerFilter !== "all" && r.organizerKey !== effectiveOrganizerFilter) return false;
      if (s && ![r.title, r.location ?? "", r.organizer_name ?? "", r.distances]
        .some((v) => v.toLowerCase().includes(s))) return false;
      return true;
    });
    list.sort((a, b) => {
      switch (sortBy) {
        case "date_desc": return b.event_date.localeCompare(a.event_date);
        case "title_asc": return a.title.localeCompare(b.title, lang);
        case "location_asc": return (a.location ?? "").localeCompare(b.location ?? "", lang);
        default: return a.event_date.localeCompare(b.event_date);
      }
    });
    return list;
  }, [allRows, search, catFilter, effectiveYearFilter, monthFilter, effectiveCityFilter, effectiveOrganizerFilter, sortBy, lang]);

  const grouped = useMemo(() => {
    const map = new Map<string, Row[]>();
    filtered.forEach((r) => {
      const key = r.event_date.slice(0, 7);
      const group = map.get(key) ?? [];
      group.push(r);
      map.set(key, group);
    });
    const keys = Array.from(map.keys()).sort((a, b) =>
      sortBy === "date_desc" ? b.localeCompare(a) : a.localeCompare(b)
    );
    return keys.map((k) => {
      const label = calendarDate(k, lang === "uk" ? "uk-UA" : "en-US", true);
      return { key: k, label: label.charAt(0).toUpperCase() + label.slice(1), rows: map.get(k) ?? [] };
    });
  }, [filtered, sortBy, lang]);

  const fmtDate = (iso: string) => calendarDate(iso, lang === "uk" ? "uk-UA" : "en-US");

  const openCreate = () => { setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (shown: Row) => {
    const r = (rows.find((x) => x.id === shown.id) ?? shown) as Row;
    setForm({
      id: r.id,
      title: r.title,
      event_date: r.event_date,
      location: r.location ?? "",
      distances: r.distances ?? "",
      organizer_name: r.organizer_name ?? "",
      category: r.category ?? "",
      url: r.url ?? "",
      notes: r.notes ?? "",
      registration_status: r.registration_status ?? null,
      registration_opens_on: r.registration_opens_on ?? null,
      registration_open_until: r.registration_open_until ?? null,
      info_source_url: r.info_source_url ?? null,
      info_checked_on: r.info_checked_on ?? null,
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.title || !form.event_date) {
      toast.error(lang === "uk" ? "Назва і дата обов'язкові" : "Title and date are required");
      return;
    }
    setBusy(true);
    const payload: any = {
      title: form.title,
      event_date: form.event_date,
      location: form.location || null,
      distances: form.distances || null,
      organizer_name: form.organizer_name || null,
      category: form.category || null,
      url: form.url || null,
      notes: form.notes || null,
      ...registrationAdminPayload(form),
    };
    const { error } = form.id
      ? await supabase.from("calendar_events" as any).update(payload).eq("id", form.id)
      : await supabase.from("calendar_events" as any).insert({ ...payload, created_by: user?.id });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(lang === "uk" ? "Збережено" : "Saved");
    setDialogOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm(lang === "uk" ? "Видалити подію з календаря?" : "Delete this calendar event?")) return;
    const { error } = await supabase.from("calendar_events" as any).delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(lang === "uk" ? "Видалено" : "Deleted");
    load();
  };

  const seo = discoverySeo(path, lang);
  const faqItems = useMemo(() => calendarFaq({
    lang,
    summary: seasonSummary(allRows, new Date().toISOString().slice(0, 10)),
    fmtDate: (iso) => calendarDate(iso, lang === "uk" ? "uk-UA" : "en-US"),
    ...(cityCal ? { city: cityCal } : {}),
    cities: CITY_CALENDARS,
  }), [allRows, lang, cityCal]);

  const renderTitle = (r: Row) => (
    <>
      {r.source === "platform" ? (
        <Link to={r.url ?? "#"} className="hover:text-primary">{r.title}</Link>
      ) : r.url ? (
        internalPath(r.url) ? (
          <Link to={internalPath(r.url) ?? r.url} className="hover:text-primary">{r.title}</Link>
        ) : (
          <a href={r.url} target="_blank" rel="noreferrer" className="hover:text-primary inline-flex items-center gap-1">
            {r.title}<ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        )
      ) : r.title}
      {r.category && (
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">
          {t.categories[r.category as EventCategory] ?? r.category}
        </div>
      )}
    </>
  );

  const renderActions = (r: Row) => (
    <>
      <StartActions source={r.source === "platform" ? "event" : "calendar"} id={r.id} />
      {r.source === "platform" ? (
        <Button asChild size="sm" variant="outline">
          <Link to={r.url ?? "#"}>{lang === "uk" ? "Деталі" : "Details"}</Link>
        </Button>
      ) : (
        <div className="flex flex-wrap justify-end items-center gap-1">
          {r.url && (
            internalPath(r.url) ? (
              <Button asChild size="sm" variant="outline">
                <Link to={internalPath(r.url) ?? r.url}>{lang === "uk" ? "Деталі" : "Details"}</Link>
              </Button>
            ) : (
              <Button asChild size="sm" variant="secondary" className="hover:bg-primary hover:text-primary-foreground transition-colors">
                <a href={r.url} target="_blank" rel="noreferrer">
                  {lang === "uk" ? "Перейти" : "Open"}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            )
          )}
          {(isAdmin || (isOrganizer && r.created_by === user?.id)) && (
            <>
              <Button size="icon" variant="ghost" onClick={() => openEdit(r)} title={lang === "uk" ? "Редагувати" : "Edit"}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => remove(r.id)} title={lang === "uk" ? "Видалити" : "Delete"}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title={seo.title} description={seo.description} canonical={path} />
      <Header />
      <main className="flex-1 container py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              {CITY_EXTRA.has(scope)
                ? (lang === "uk" ? `Календар забігів ${cityCal!.ukGen} 2027` : `${cityCal!.en} running calendar 2027`)
                : scope === "uzhhorod"
                ? (lang === "uk" ? "Календар забігів Ужгорода 2027" : "Uzhhorod running calendar 2027")
                : scope === "vinnytsia"
                ? (lang === "uk" ? "Календар забігів Вінниці 2027" : "Vinnytsia running calendar 2027")
                : scope === "kharkiv"
                ? (lang === "uk" ? "Календар забігів Харкова 2027" : "Kharkiv running calendar 2027")
                : (lang === "uk" ? "Календар забігів України 2027" : "Ukraine running calendar 2027")}
            </h1>
            <p className="mt-3 text-muted-foreground">
              {CITY_EXTRA.has(scope)
                ? (lang === "uk" ? `Забіги та пробіги ${cityCal!.ukGen} 2027: дати, місця проведення й опубліковані дистанції. Умови та реєстрацію уточнюйте на сторінці відповідного старту.` : seo.description)
                : scope === "uzhhorod"
                ? (lang === "uk" ? "Забіги та пробіги Ужгорода 2027: Krayna Uzhhorod Marathon 9 травня — марафон, півмарафон, 10 км і естафета. Дати, місця проведення й опубліковані дистанції. Умови та реєстрацію уточнюйте на сторінці відповідного старту." : seo.description)
                : scope === "vinnytsia"
                ? (lang === "uk" ? "Забіги та пробіги Вінниці 2027: VINNYTSIA RUN 23 травня та 5 вересня. Дати, місця проведення й опубліковані дистанції. Умови та реєстрацію уточнюйте на сторінці відповідного старту." : seo.description)
                : scope === "kharkiv"
                ? (lang === "uk" ? "Забіги та пробіги Харкова 2027: афіша сезону, опубліковані дати, місця проведення, дистанції й організатори. Умови та реєстрацію уточнюйте на сторінці відповідного старту." : seo.description)
                : (lang === "uk" ? "Забіги та пробіги України 2027: марафони, півмарафони, трейли й інші спортивні старти. Дати, міста, дистанції та організатори. Найближчі старти 2026 року також залишаються в календарі." : seo.description)}
            </p>
            <PageViews pageKey={`page:${path.slice(1)}`} className="mt-3" />
          </div>
        </div>
        {scope === "kharkiv" && <KharkivSeasonLink className="mb-8" />}


        <div className="flex justify-end mb-4">
          {canManage ? (

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  {lang === "uk" ? "Додати подію" : "Add event"}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>
                    {form.id
                      ? (lang === "uk" ? "Редагувати подію" : "Edit event")
                      : (lang === "uk" ? "Нова подія в календарі" : "New calendar event")}
                  </DialogTitle>
                </DialogHeader>
                <div className="grid gap-3">
                  <div className="grid gap-1.5">
                    <Label>{lang === "uk" ? "Назва" : "Title"} *</Label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <Label>{lang === "uk" ? "Дата" : "Date"} *</Label>
                      <Input type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label>{lang === "uk" ? "Категорія" : "Category"}</Label>
                      <Select value={form.category || "none"} onValueChange={(v) => setForm({ ...form, category: v === "none" ? "" : v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {EVENT_CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>{t.categories[c]}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <Label>{lang === "uk" ? "Місце" : "Location"}</Label>
                    <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label>{lang === "uk" ? "Дистанції" : "Distances"}</Label>
                    <div className="flex flex-wrap gap-2">
                      {[1, 3, 5, 10, 21.1, 42.2, 50, 100].map((km) => {
                        const label = `${km} ${lang === "uk" ? "км" : "km"}`;
                        const parts = form.distances.split(",").map((s) => s.trim()).filter(Boolean);
                        const active = parts.includes(label);
                        return (
                          <Button
                            key={km}
                            type="button"
                            size="sm"
                            variant={active ? "default" : "outline"}
                            onClick={() => {
                              const next = active
                                ? parts.filter((p) => p !== label)
                                : [...parts, label];
                              setForm({ ...form, distances: next.join(", ") });
                            }}
                          >
                            {label}
                          </Button>
                        );
                      })}
                    </div>
                    <Input
                      placeholder={lang === "uk" ? "5 км, 10 км, 21 км або своя дистанція" : "5 km, 10 km, 21 km or custom"}
                      value={form.distances}
                      onChange={(e) => setForm({ ...form, distances: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label>{lang === "uk" ? "Організатор" : "Organizer"}</Label>
                    <Input value={form.organizer_name} onChange={(e) => setForm({ ...form, organizer_name: e.target.value })} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label>{lang === "uk" ? "Посилання" : "Link"}</Label>
                    <Input placeholder="https://..." value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label>{lang === "uk" ? "Нотатки" : "Notes"}</Label>
                    <Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                  </div>
                  <RegistrationAdminFields value={form} onChange={(patch) => setForm({ ...form, ...patch })} />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    {lang === "uk" ? "Скасувати" : "Cancel"}
                  </Button>
                  <Button onClick={submit} disabled={busy}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    {lang === "uk" ? "Зберегти" : "Save"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                if (!user) {
                  toast.info(lang === "uk"
                    ? "Щоб додати подію, увійдіть як організатор або адмін"
                    : "Sign in as organizer or admin to add an event");
                } else {
                  toast.warning(lang === "uk"
                    ? "Лише організатори та адміністратори можуть додавати події в календар. Перейдіть у профіль і подайте заявку як організатор."
                    : "Only organizers and admins can add calendar events. Apply as an organizer in your profile.");
                }
              }}
            >
              <Plus className="h-4 w-4" />
              {lang === "uk" ? "Додати подію" : "Add event"}
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-sm text-muted-foreground mr-1">
            {lang === "uk" ? "Рік:" : "Year:"}
          </span>
          {yearOptions.map((y) => (
            <Button
              key={y}
              size="sm"
              variant={effectiveYearFilter === y ? "default" : "outline"}
              onClick={() => {
                setYearFilter(y);
                if (monthFilter !== "all" && !monthFilter.startsWith(y)) setMonthFilter("all");
              }}
            >
              {y}
            </Button>
          )).flatMap((el, i) => i === 0 ? [el, (
          <Button
            key="all"
            size="sm"
            variant={effectiveYearFilter === "all" ? "default" : "outline"}
            onClick={() => { setYearFilter("all"); }}
          >
            {lang === "uk" ? "Усі роки" : "All years"}
          </Button>
          )] : [el])}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 mb-6">
          <Input
            placeholder={lang === "uk" ? "Пошук за назвою, місцем…" : "Search by title, location…"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={catFilter} onValueChange={setCatFilter}>
            <SelectTrigger><SelectValue placeholder={lang === "uk" ? "Категорія" : "Category"} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{lang === "uk" ? "Усі категорії" : "All categories"}</SelectItem>
              {EVENT_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{t.categories[c]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={monthFilter} onValueChange={setMonthFilter}>
            <SelectTrigger><SelectValue placeholder={lang === "uk" ? "Місяць" : "Month"} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{lang === "uk" ? "Усі місяці" : "All months"}</SelectItem>
              {monthsShown.map((m) => {
                const label = calendarDate(m, lang === "uk" ? "uk-UA" : "en-US", true);
                return <SelectItem key={m} value={m}>{label}</SelectItem>;
              })}
            </SelectContent>
          </Select>
          {cityOptions.length > 1 && (
            <Select value={effectiveCityFilter} onValueChange={setCityFilter}>
              <SelectTrigger><SelectValue placeholder={lang === "uk" ? "Місто" : "City"} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{lang === "uk" ? "Усі міста" : "All cities"}</SelectItem>
                {cityOptions.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={effectiveOrganizerFilter} onValueChange={setOrganizerFilter}>
            <SelectTrigger aria-label={lang === "uk" ? "Організатор" : "Organizer"} className="min-w-0 [&>span]:truncate">
              <SelectValue placeholder={lang === "uk" ? "Організатор" : "Organizer"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{lang === "uk" ? "Усі організатори" : "All organizers"}</SelectItem>
              {organizerOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
            <SelectTrigger>
              <ArrowUpDown className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_asc">{lang === "uk" ? "Дата ↑" : "Date ↑"}</SelectItem>
              <SelectItem value="date_desc">{lang === "uk" ? "Дата ↓" : "Date ↓"}</SelectItem>
              <SelectItem value="title_asc">{lang === "uk" ? "Назва А→Я" : "Title A→Z"}</SelectItem>
              <SelectItem value="location_asc">{lang === "uk" ? "Місце А→Я" : "Location A→Z"}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <nav aria-label={lang === "uk" ? "Календарі забігів" : "Race calendars"} className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8 mb-6">
          <Button asChild variant={scope === "ukraine" ? "default" : "outline"} className="w-full justify-center"><Link to="/calendar?year=2027">{lang === "uk" ? "Україна" : "Ukraine"}</Link></Button>
          {CITY_CALENDARS.map((c) => (
            <Button key={c.scope} asChild variant={scope === c.scope ? "default" : "outline"} className="w-full justify-center"><Link to={`/calendar/${c.scope}` as "/calendar/kharkiv"}>{lang === "uk" ? c.uk : c.en}</Link></Button>
          ))}
        </nav>



        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              {scope === "kharkiv" && yearFilter === "2027" ? (lang === "uk" ? "Окремі старти Харкова 2027 ще не додані. Афіша сезону — нижче." : "Individual Kharkiv races for 2027 have not been added yet. See the season poster below.") : (lang === "uk" ? "Подій не знайдено" : "No events found")}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {grouped.map((group) => (
                <section key={group.key}>
                  <div className="sticky top-0 z-10 bg-primary text-primary-foreground px-4 py-2 border-b border-border">
                    <h2 className="font-display text-lg font-semibold tracking-tight">
                      {group.label}
                      <span className="ml-2 text-xs font-normal opacity-80">
                        {group.rows.length}
                      </span>
                    </h2>
                  </div>
                  <ul className="lg:hidden divide-y divide-border">
                    {group.rows.map((r, idx) => (
                      <li
                        key={`${r.source}-${r.id}`}
                        className={`p-4 min-w-0 ${idx % 2 === 0 ? "bg-background" : "bg-muted/40"}`}
                      >
                        <div className="text-xs font-semibold uppercase tracking-wide text-primary">{fmtDate(r.event_date)}</div>
                        <div className="mt-1 font-medium break-words">{renderTitle(r)}</div>
                        <dl className="mt-2 grid grid-cols-1 gap-1 text-sm sm:grid-cols-3 sm:gap-3">
                          <div className="min-w-0">
                            <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{lang === "uk" ? "Місце" : "Location"}</dt>
                            <dd className="break-words text-muted-foreground">{r.location || (lang === "uk" ? "Україна та весь світ" : "Ukraine and worldwide")}</dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{lang === "uk" ? "Дистанції" : "Distances"}</dt>
                            <dd className="break-words">{calendarDistance(r.distances, lang)}</dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{lang === "uk" ? "Організатор" : "Organizer"}</dt>
                            <dd className="break-words text-muted-foreground">{r.organizer_name || "—"}</dd>
                          </div>
                        </dl>
                        <div className="mt-3 flex flex-wrap items-center gap-2 [&>*]:justify-start">{renderActions(r)}</div>
                      </li>
                    ))}
                  </ul>
                  <div className="hidden lg:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{lang === "uk" ? "Дата" : "Date"}</TableHead>
                        <TableHead>{lang === "uk" ? "Назва" : "Title"}</TableHead>
                        <TableHead>{lang === "uk" ? "Місце" : "Location"}</TableHead>
                        <TableHead>{lang === "uk" ? "Дистанції" : "Distances"}</TableHead>
                        <TableHead>{lang === "uk" ? "Організатор" : "Organizer"}</TableHead>
                        <TableHead className="text-right">{lang === "uk" ? "Дії" : "Actions"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {group.rows.map((r, idx) => (
                        <TableRow
                          key={`${r.source}-${r.id}`}
                          className={idx % 2 === 0
                            ? "bg-background hover:!bg-background"
                            : "bg-muted/40 hover:!bg-muted/40"}
                        >
                          <TableCell className="whitespace-nowrap text-sm">{fmtDate(r.event_date)}</TableCell>
                          <TableCell className="font-medium">{renderTitle(r)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground whitespace-normal min-w-40 max-w-80 break-words">{r.location || (lang === "uk" ? "Україна та весь світ" : "Ukraine and worldwide")}</TableCell>
                          <TableCell className="text-sm">{calendarDistance(r.distances, lang)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{r.organizer_name || "—"}</TableCell>
                          <TableCell className="text-right">{renderActions(r)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <DiscoveryFaq
          className="mt-12"
          title={cityCal
            ? (lang === "uk" ? `Запитання про календар забігів ${cityCal.ukGen}` : `${cityCal.en} race calendar: questions and answers`)
            : (lang === "uk" ? "Запитання про календар забігів" : "Race calendar: questions and answers")}
          items={faqItems}
        />

        <section aria-label={lang === "uk" ? "Партнери" : "Partners"} className="mt-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-center">
            {lang === "uk" ? "Партнери" : "Partners"}
          </h2>
          <div className="mt-6">
            <SiSPartnerBanner />
          </div>
        </section>
        <InsuranceBanner />
      </main>

      <Footer />
    </div>
  );
};

export default CalendarPage;
