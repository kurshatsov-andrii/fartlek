import { Image } from "expo-image";
import { Text, View } from "react-native";

import { ZoomLink } from "@/components/ui/ZoomLink";
import { dayOf, soonLabel, weekdayOf } from "@/lib/starts";
import { numerals } from "@/lib/theme";
import type { Start } from "@/lib/use-starts";

/** One start in a list: its date set like a bib number, then what, where and how far. */
export function StartRow({ start, today, showMonth = false }: { start: Start; today: string; showMonth?: boolean }) {
  const soon = soonLabel(start.date, today);
  const month = start.date.slice(5, 7);
  return (
    <ZoomLink
      href={{ pathname: "/start/[source]/[id]", params: { source: start.source, id: start.id } }}
      accessibilityLabel={`${start.title}, ${dayOf(start.date)}.${month}${start.city ? `, ${start.city}` : ""}`}
    >
      {/* No pressed-state class here: it would make this View take the tap away from the link on a phone. ZoomLink shows the pressed state. */}
      <View className="min-h-[72px] flex-row items-center gap-item px-margin py-item">
        <View className="w-[52px] items-center">
          <Text className="text-foreground" style={{ fontFamily: numerals, fontSize: 28, lineHeight: 34 }}>
            {dayOf(start.date)}
          </Text>
          <Text className="text-[13px] text-muted-foreground">{showMonth ? `${month} · ${weekdayOf(start.date)}` : weekdayOf(start.date)}</Text>
        </View>
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{start.title}</Text>
          {start.location ? (
            <Text className="text-[15px] leading-[20px] text-muted-foreground" numberOfLines={1}>
              {start.location}
            </Text>
          ) : null}
          {soon || start.distances ? (
            <Text className="text-[13px] leading-[18px] text-muted-foreground" numberOfLines={1}>
              {soon ? <Text className="font-semibold text-primary">{soon}</Text> : null}
              {soon && start.distances ? "   " : ""}
              {start.distances}
            </Text>
          ) : null}
        </View>
        {start.imageUrl ? (
          <Image
            source={{ uri: start.imageUrl }}
            contentFit="contain"
            transition={200}
            accessibilityIgnoresInvertColors
            style={{ width: 64, height: 64, borderRadius: 8 }}
          />
        ) : null}
      </View>
    </ZoomLink>
  );
}

export function StartRowSkeleton() {
  return (
    <View className="min-h-[72px] flex-row items-center gap-item px-margin py-item">
      <View className="h-[44px] w-[52px] rounded-control bg-muted" />
      <View className="flex-1 gap-stack">
        <View className="h-[16px] w-4/5 rounded-control bg-muted" />
        <View className="h-[12px] w-1/2 rounded-control bg-muted" />
      </View>
    </View>
  );
}
