import { translitCity } from "@/lib/translit-city";
import { localizeDistances } from "@/lib/distances-lang";
import { useL } from "@/lib/use-l";
import { useApp } from "@/contexts/AppContext";
import { useEffect, useMemo, useState } from "react";
import { PageViews } from "@/components/PageViews";
import { Link } from "@/lib/router-compat";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2, MapPin, Calendar as CalendarIcon, ExternalLink, X, Search } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InsuranceBanner } from "@/components/InsuranceBanner";
import { SEO } from "@/components/SEO";
import { discoverySeo } from "@/lib/discovery-seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { YearFilterButtons, matchesYear } from "@/components/YearFilterButtons";
import { supabase } from "@/integrations/supabase/client";
import { eventCity } from "@/lib/utils";
import { findCityCoords, prettyCity } from "@/lib/uaCities";
import { StartActions } from "@/components/StartActions";

type Source = "event" | "start" | "calendar";

interface MapItem {
  id: string;
  title: string;
  titleEn: string | null;
  date: string | null;
  city: string;
  coords: [number, number];
  source: Source;
  href: string;
  external: boolean;
  distances: string;
}

interface CityGroup {
  city: string;
  coords: [number, number];
  items: MapItem[];
}

const SOURCE_LABEL: Record<Source, [string, string]> = {
  event: ["Подія на платформі", "Platform event"],
  start: ["Старт", "Race"],
  calendar: ["Календар", "Calendar"],
};

const fmtDate = (d: string | null) => {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  return `${day}.${m}.${y}`;
};

const markerIcon = (city: string, count: number, active: boolean) =>
  L.divIcon({
    className: "",
    html: `<div style="transform:translate(-50%,-100%);white-space:nowrap;display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font:600 12px/1.2 system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.25);background:${active ? "hsl(24 95% 53%)" : "#ffffff"};color:${active ? "#ffffff" : "#1f2937"};border:2px solid ${active ? "#ffffff" : "hsl(24 95% 53%)"}">📍 ${city} <span style="background:${active ? "rgba(255,255,255,.25)" : "hsl(24 95% 53%)"};color:#fff;border-radius:999px;padding:0 6px">${count}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

const FlyTo = ({ coords }: { coords: [number, number] | null }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo(coords, Math.max(map.getZoom(), 8), { duration: 0.8 });
  }, [coords, map]);
  return null;
};

const EventsMap = () => {
  const L = useL();
  const { lang } = useApp();
  const cityName = (c: string) => (lang === "en" ? translitCity(c) : c);
  const itemTitle = (i: MapItem) => (lang === "en" && i.titleEn?.trim() ? i.titleEn.trim() : i.title);
  const sourceLabel = (s: Source) => SOURCE_LABEL[s][lang === "en" ? 1 : 0];
  const [items, setItems] = useState<MapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [year, setYear] = useState<string>("all");

  useEffect(() => {
    (async () => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const [{ data: ev }, { data: starts }, { data: cal }] = await Promise.all([
        supabase
          .from("events")
          .select("id, slug, title, title_en, event_date, location, distances(distance_km, is_active)")
          .eq("status", "published")
          .gte("event_date", todayIso),
        supabase
          .from("telegram_starts")
          .select("id, slug, title, title_en, event_date, city, region, distances_km")
          .eq("status", "published")
          .or(`event_date.gte.${todayIso},registration_open_until.gte.${todayIso}`),
        supabase
          .from("calendar_events" as any)
          .select("id, title, title_en, event_date, location, distances, url")
          .gte("event_date", todayIso),
      ]);

      const acc: MapItem[] = [];

      ((ev as any[]) ?? []).forEach((e) => {
        const city = eventCity(e.location);
        const coords = city ? findCityCoords(city) : null;
        if (!coords) return;
        acc.push({
          id: `e-${e.id}`,
          title: e.title,
          titleEn: e.title_en ?? null,
          date: e.event_date,
          city: prettyCity(city),
          coords,
          source: "event",
          href: `/events/${e.slug ?? e.id}`,
          external: false,
          distances: (e.distances ?? [])
            .filter((d: any) => d.is_active !== false)
            .map((d: any) => `${d.distance_km} км`)
            .join(", "),
        });
      });

      ((starts as any[]) ?? []).forEach((s) => {
        const city = (s.city ?? "").split(",")[0].trim();
        const coords = city ? findCityCoords(city, s.region) : null;
        if (!coords) return;
        acc.push({
          id: `s-${s.id}`,
          title: s.title || "Без назви",
          titleEn: s.title_en ?? null,
          date: s.event_date,
          city: prettyCity(city),
          coords,
          source: "start",
          href: `/starts/${s.slug}`,
          external: false,
          distances: [...(s.distances_km ?? [])]
            .sort((a: number, b: number) => Number(b) - Number(a))
            .map((d: number) => `${d} км`)
            .join(", "),
        });
      });

      ((cal as any[]) ?? []).forEach((c) => {
        const city = eventCity(c.location);
        const coords = city ? findCityCoords(city) : null;
        if (!coords) return;
        acc.push({
          id: `c-${c.id}`,
          title: c.title,
          titleEn: c.title_en ?? null,
          date: c.event_date,
          city: prettyCity(city),
          coords,
          source: "calendar",
          href: c.url || "",
          external: !!c.url && !c.url.startsWith("/"),
          distances: c.distances ?? "",
        });
      });

      // de-duplicate по назві + даті
      const seen = new Set<string>();
      const unique = acc.filter((i) => {
        const key = `${i.title.trim().toLowerCase()}|${i.date}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      setItems(unique);
      setLoading(false);
    })();
  }, []);

  const groups = useMemo<CityGroup[]>(() => {
    const map = new Map<string, CityGroup>();
    items.filter((i) => matchesYear(i.date, year)).forEach((i) => {
      const g = map.get(i.city) ?? { city: i.city, coords: i.coords, items: [] };
      g.items.push(i);
      map.set(i.city, g);
    });
    return Array.from(map.values())
      .map((g) => ({
        ...g,
        items: g.items.sort((a, b) => (a.date || "").localeCompare(b.date || "")),
      }))
      .sort((a, b) => b.items.length - a.items.length);
  }, [items, year]);

  const visibleGroups = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return groups;
    return groups.filter((g) => (g.city.toLowerCase().includes(s) || translitCity(g.city).toLowerCase().includes(s)));
  }, [groups, q]);

  const activeGroup = groups.find((g) => g.city === selected) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        {...discoverySeo("/map")}
        canonical="/map"
      />
      <Header />
      <main className="flex-1 container py-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">{L("Забіги України 2027 на мапі", "Ukraine races 2027 on the map")}</h1>
        <p className="text-muted-foreground mb-6">
          {L(`Натисни на місто, щоб побачити старти та перейти до реєстрації. Усього ${items.length} подій у ${groups.length} містах.`, `Tap a city to see its races and go to registration. ${items.length} events in ${groups.length} cities in total.`)}
        </p>
        <PageViews pageKey="page:map" className="mb-6" />
        <YearFilterButtons value={year} onChange={(y) => { setYear(y); setSelected(null); }} className="mb-4" />


        {loading ? (
          <div className="h-[60vh] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
            <Card className="overflow-hidden h-[50vh] lg:h-[72vh]">
              <MapContainer
                center={[48.9, 31.2]}
                zoom={6}
                scrollWheelZoom
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <FlyTo coords={activeGroup?.coords ?? null} />
                {visibleGroups.map((g) => (
                  <Marker
                    key={g.city}
                    position={g.coords}
                    icon={markerIcon(cityName(g.city), g.items.length, g.city === selected)}
                    eventHandlers={{ click: () => setSelected(g.city) }}
                  />
                ))}
              </MapContainer>
            </Card>

            <div className="flex flex-col gap-3 lg:h-[72vh]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L("Пошук міста", "Search city")} className="pl-9" />
              </div>

              {activeGroup ? (
                <Card className="flex-1 overflow-auto p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="font-display text-xl font-bold flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />{cityName(activeGroup.city)}
                      </h2>
                      <p className="text-sm text-muted-foreground">{activeGroup.items.length} {L("подій", "events")}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setSelected(null)}><X className="h-4 w-4" /></Button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {activeGroup.items.map((i) => (
                      <div key={i.id} className="rounded-lg border border-border p-3">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-1">
                          {i.date && <span className="inline-flex items-center gap-1"><CalendarIcon className="h-3.5 w-3.5" />{fmtDate(i.date)}</span>}
                          <span className="px-1.5 py-0.5 rounded bg-muted">{sourceLabel(i.source)}</span>
                        </div>
                        <h3 className="font-semibold leading-snug mb-1">{itemTitle(i)}</h3>
                        <StartActions source={i.source} id={i.id.slice(2)} />
                        {i.distances && <p className="text-xs text-muted-foreground mb-2">{localizeDistances(i.distances, lang)}</p>}
                        {i.href && (
                          i.external ? (
                            <Button asChild size="sm" variant="secondary" className="w-full">
                              <a href={i.href} target="_blank" rel="noreferrer">{L("Реєстрація", "Register")} <ExternalLink className="h-3.5 w-3.5 ml-1.5" /></a>
                            </Button>
                          ) : (
                            <Button asChild size="sm" className="w-full"><Link to={i.href}>{L("Детальніше та реєстрація", "Details & registration")}</Link></Button>
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              ) : (
                <Card className="flex-1 overflow-auto p-4">
                  <h2 className="font-semibold mb-3">{L("Міста з подіями", "Cities with events")}</h2>
                  <div className="flex flex-col">
                    {visibleGroups.map((g) => (
                      <button
                        key={g.city}
                        onClick={() => setSelected(g.city)}
                        className="flex items-center justify-between gap-2 py-2 px-2 rounded-md hover:bg-muted text-left"
                      >
                        <span className="inline-flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-primary" />{cityName(g.city)}</span>
                        <span className="text-sm font-semibold text-muted-foreground">{g.items.length}</span>
                      </button>
                    ))}
                    {visibleGroups.length === 0 && <p className="text-sm text-muted-foreground">{L("Нічого не знайдено", "Nothing found")}</p>}
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
        <InsuranceBanner />
      </main>
      <Footer />
    </div>
  );
};

export default EventsMap;
