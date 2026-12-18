import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import { Platform, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { getStart, type GetStartOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { entriesForEvent } from "@/lib/registrations";
import { categoryLabel, dayOf, longDate, startKey } from "@/lib/starts";
import { numerals, useThemeColors } from "@/lib/theme";
import { useCabinet } from "@/lib/use-registrations";
import { type SavedStart, useSaved } from "@/lib/use-saved";
import { useStarts } from "@/lib/use-starts";

const SOURCES = ["event", "start", "calendar"] as const;
type Source = (typeof SOURCES)[number];

const REGISTRATION: Record<string, string> = {
  open: "Реєстрація відкрита",
  expected: "Реєстрація очікується",
  closed: "Реєстрацію закрито",
  cancelled: "Старт скасовано",
};

const price = (value: number) => (value > 0 ? `${value} грн` : "безкоштовно");

/** The list fields of a start, which is what a saved start keeps. */
function summaryOf(s: SavedStart): SavedStart {
  return {
    source: s.source, id: s.id, title: s.title, date: s.date, location: s.location, city: s.city, lat: s.lat, lng: s.lng,
    distances: s.distances, organizer: s.organizer, category: s.category, imageUrl: s.imageUrl,
  };
}

export default function StartScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ source: string; id: string }>();
  const source = SOURCES.find((s) => s === params.source) as Source | undefined;
  const router = useRouter();
  const { starts } = useStarts();
  const saved = useSaved();
  const { registrations } = useCabinet();
  const known = starts.find((s) => startKey(s) === `${params.source}:${params.id}`);
  const [detail, setDetail] = useState<GetStartOutput | null>(null);
  const [ratio, setRatio] = useState(1);
  const [problem, setProblem] = useState<"missing" | "error" | "unavailable" | null>(null);

  const load = useCallback(() => {
    if (!source || !params.id) {
      setProblem("missing");
      return;
    }
    setProblem(null);
    getStart({ source, id: params.id }).then(setDetail, (error: unknown) => {
      const status = (error as { status?: number }).status;
      setProblem(error instanceof BackendUnavailableError ? "unavailable" : status === 404 || status === 400 ? "missing" : "error");
    });
  }, [source, params.id]);
  useEffect(load, [load]);

  const start = detail ?? known;
  const poster = detail?.posterUrl ?? null;
  const link = detail?.canRegister ? detail.registerUrl : null;
  const shareUrl = detail?.siteUrl ?? detail?.registerUrl ?? null;
  const facts = start
    ? [
        ["Місце", start.location],
        ["Дистанції", start.distances || null],
        ["Організатор", start.organizer],
        ["Вид", categoryLabel(start.category)],
      ].filter((fact): fact is [string, string] => Boolean(fact[1]))
    : [];
  // A start that is about to begin no longer takes entries, so "open" is said only while the button is offered.
  // Someone already entered sees their ticket instead of a second registration.
  const entries = detail?.source === "event" ? entriesForEvent(registrations, detail.id) : [];
  const entered = entries.length > 0;
  const state = entered
    ? "Ви вже зареєстровані"
    : detail && (detail.registration !== "open" || detail.canRegister)
      ? REGISTRATION[detail.registration]
      : undefined;
  const hasAction = Boolean(entered || link || detail?.siteUrl);
  const isSaved = start ? saved.isSaved(start) : false;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
          headerTintColor: c.foreground,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      {start ? (
        <HeaderActions
          actions={[
            {
              icon: isSaved ? "bookmark.fill" : "bookmark",
              android: isSaved ? "bookmark_added" : "bookmark",
              label: isSaved ? "Прибрати зі збережених" : "Зберегти",
              onPress: () => {
                // Saving is tied to the account, so the way in comes first.
                if (saved.signedIn) void saved.toggle(summaryOf(start));
                else router.push("/sign-in");
              },
            },
            ...(shareUrl
              ? [
                  {
                    icon: "square.and.arrow.up" as const,
                    label: "Поділитися",
                    onPress: () => {
                      Share.share({ message: `${start.title} — ${longDate(start.date)}\n${shareUrl}` }).catch(() => {});
                    },
                  },
                ]
              : []),
          ]}
        />
      ) : null}
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ ...readable, paddingBottom: (hasAction ? 96 : 32) + insets.bottom }}>
        {poster ? (
          <ZoomTarget transparentHeader={false} style={{ backgroundColor: c.card }}>
            <Image
              source={{ uri: poster }}
              placeholder={detail?.imageUrl ? { uri: detail.imageUrl } : undefined}
              contentFit="contain"
              transition={200}
              accessibilityLabel={`Афіша: ${start?.title ?? ""}`}
              onLoad={(e) => {
                // The whole poster stays visible: the frame takes the picture's own proportions.
                const { width, height } = e.source;
                if (width > 0 && height > 0) setRatio(Math.min(2, Math.max(0.6, width / height)));
              }}
              style={{ width: "100%", aspectRatio: ratio }}
            />
          </ZoomTarget>
        ) : null}
        {start ? (
          <View className="gap-group px-margin pt-inset">
            <View className="flex-row items-center gap-inset">
              <Text className="text-primary" style={{ fontFamily: numerals, fontSize: 68, lineHeight: 80 }}>
                {dayOf(start.date)}
              </Text>
              <View className="flex-1 gap-inline">
                <Text className="text-[17px] font-semibold text-foreground">{longDate(start.date).replace(/^\d+\s/, "")}</Text>
                {detail?.time ? <Text className="text-[15px] text-muted-foreground">Початок о {detail.time}</Text> : null}
                {state ? <Text className="text-[15px] text-muted-foreground">{state}</Text> : null}
              </View>
            </View>
            <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px] text-foreground">
              {start.title}
            </Text>
            {facts.length ? (
              <View>
                {facts.map(([label, value], i) => (
                  <View key={label}>
                    {i ? <View className="h-hairline bg-border" /> : null}
                    <View className="min-h-[44px] flex-row gap-item py-item">
                      <Text className="w-[104px] text-[15px] text-muted-foreground">{label}</Text>
                      <Text className="flex-1 text-[15px] leading-[20px] text-foreground">{value}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
            {detail?.options.some((o) => o.price !== null) ? (
              <View className="gap-stack">
                <Text className="text-[17px] font-semibold text-foreground">Вартість участі</Text>
                {detail.options.map((option) => (
                  <View key={option.name} className="flex-row justify-between gap-item">
                    <Text className="flex-1 text-[15px] text-foreground">{option.name}</Text>
                    {option.price !== null ? <Text className="text-[15px] text-muted-foreground">{price(option.price)}</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}
            {detail ? (
              detail.description ? (
                <Text selectable className="text-[17px] leading-[24px] text-foreground">
                  {detail.description}
                </Text>
              ) : null
            ) : problem ? null : (
              <View className="gap-stack">
                {["w-full", "w-11/12", "w-4/5", "w-2/3"].map((w) => (
                  <View key={w} className={`h-[14px] rounded-control bg-muted ${w}`} />
                ))}
              </View>
            )}
          </View>
        ) : null}
        {problem ? (
          <View className="items-center gap-item px-margin py-pause">
            <Text className="text-center text-[17px] font-semibold text-foreground">
              {problem === "missing" ? "Цього старту вже немає в календарі" : problem === "unavailable" ? "Подробиці тут зараз недоступні" : "Не вдалося завантажити подробиці"}
            </Text>
            {problem === "error" ? (
              <Button variant="tinted" onPress={load}>
                Спробувати ще раз
              </Button>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
      {detail && hasAction ? (
        <View className="absolute bottom-0 left-0 right-0 bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
          <View style={readable}>
            {entered ? (
              <Button
                className="min-h-[52px]"
                onPress={() => (entries.length === 1 && entries[0] ? router.push({ pathname: "/ticket/[id]", params: { id: entries[0].id } }) : router.push("/account"))}
              >
                {entries.length === 1 ? "Переглянути квиток" : "Мої реєстрації"}
              </Button>
            ) : link ? (
              detail.source === "event" ? (
                // Platform events are entered here; the registration shows up in the cabinet and on the site alike.
                <Button className="min-h-[52px]" onPress={() => router.push(`/register/${detail.id}`)}>
                  Зареєструватися
                </Button>
              ) : (
                <Button className="min-h-[52px]" onPress={() => void WebBrowser.openBrowserAsync(link)}>
                  Перейти до реєстрації
                </Button>
              )
            ) : detail.siteUrl ? (
              <Button variant="tinted" className="min-h-[52px]" onPress={() => void WebBrowser.openBrowserAsync(detail.siteUrl ?? "")}>
                Відкрити на сайті Фартлек
              </Button>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}
